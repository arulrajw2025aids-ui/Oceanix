import logging
import requests
import pandas as pd
from typing import Optional, Dict, Any, List
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def create_session_with_retries() -> requests.Session:
    """
    Creates a requests Session with automatic retries for resilient API calls.
    """
    session = requests.Session()
    retries = Retry(
        total=5,
        backoff_factor=1,
        status_forcelist=[429, 500, 502, 503, 504],
        allowed_methods=["GET"]
    )
    adapter = HTTPAdapter(max_retries=retries)
    session.mount("http://", adapter)
    session.mount("https://", adapter)
    return session

def fetch_obis_occurrences(
    scientificname: str,
    geometry: str,
    startdate: str,
    enddate: str,
    size: int = 5000
) -> List[Dict[str, Any]]:
    """
    Fetches historical fish migration data from the OBIS API.

    Args:
        scientificname (str): Scientific name of the species (e.g., "Thunnus").
        geometry (str): WKT POLYGON string to restrict results.
        startdate (str): Start date in YYYY-MM-DD format.
        enddate (str): End date in YYYY-MM-DD format.
        size (int): Number of records to fetch per page.

    Returns:
        List[Dict[str, Any]]: A list of raw occurrence records.
    """
    url = "https://api.obis.org/v3/occurrence"
    session = create_session_with_retries()
    
    params = {
        "scientificname": scientificname,
        "geometry": geometry,
        "startdate": startdate,
        "enddate": enddate,
        "size": size
    }

    all_records = []
    after = None
    
    logger.info(f"Starting OBIS API extraction for {scientificname} from {startdate} to {enddate}")
    
    while True:
        if after:
            params["after"] = after
            
        try:
            response = session.get(url, params=params, timeout=30)
            response.raise_for_status()
            data = response.json()
            
            results = data.get("results", [])
            if not results:
                break
                
            all_records.extend(results)
            logger.info(f"Fetched {len(results)} records. Total so far: {len(all_records)}")
            
            # OBIS v3 uses the 'id' of the last record for deep pagination 'after'
            if len(results) < size:
                break # Last page
            after = results[-1].get("id")
            if not after:
                break # Failsafe if 'id' is missing
                
        except requests.exceptions.RequestException as e:
            logger.error(f"Error fetching data from OBIS API: {e}")
            break
            
    return all_records

def clean_obis_data(raw_data: List[Dict[str, Any]]) -> pd.DataFrame:
    """
    Cleans and structures the raw OBIS data into a Pandas DataFrame.

    Args:
        raw_data (List[Dict[str, Any]]): Raw occurrence records.

    Returns:
        pd.DataFrame: Cleaned dataframe.
    """
    if not raw_data:
        logger.warning("No data provided to clean.")
        return pd.DataFrame()
        
    df = pd.DataFrame(raw_data)
    
    # Required columns mapped to our simplified schema
    target_columns = {
        "scientificName": "species",
        "decimalLatitude": "latitude",
        "decimalLongitude": "longitude",
        "eventDate": "date",
        "depth": "depth",
        "individualCount": "count",
        "basisOfRecord": "basisOfRecord"
    }
    
    # Ensure all target columns exist (fill with NaN if missing)
    for col in target_columns.keys():
        if col not in df.columns:
            df[col] = None
            
    # Subset and rename columns
    df = df[list(target_columns.keys())].rename(columns=target_columns)
    
    # Clean data: Drop records with missing lat/long or date
    initial_len = len(df)
    df.dropna(subset=["latitude", "longitude", "date"], inplace=True)
    logger.info(f"Dropped {initial_len - len(df)} records due to missing lat/long/date")
    
    # Convert numerical types
    df["latitude"] = pd.to_numeric(df["latitude"], errors="coerce")
    df["longitude"] = pd.to_numeric(df["longitude"], errors="coerce")
    df["depth"] = pd.to_numeric(df["depth"], errors="coerce")
    df["count"] = pd.to_numeric(df["count"], errors="coerce")
    
    # Parse eventDate into datetime
    df["date"] = pd.to_datetime(df["date"], errors="coerce", utc=True)
    # Drop rows where date parsing failed
    df.dropna(subset=["date"], inplace=True)
    
    # Sort chronologically
    df.sort_values(by="date", inplace=True)
    df.reset_index(drop=True, inplace=True)
    
    return df

def save_to_csv(df: pd.DataFrame, filepath: str):
    """Saves the DataFrame to a CSV file."""
    if df.empty:
        logger.warning("DataFrame is empty. Not saving to CSV.")
        return
    df.to_csv(filepath, index=False)
    logger.info(f"Data saved to {filepath}")

def save_to_postgres(df: pd.DataFrame, db_url: str, table_name: str = "fish_migrations"):
    """
    Saves the DataFrame directly to a PostgreSQL database.
    Requires SQLAlchemy and psycopg2-binary.
    """
    if df.empty:
        logger.warning("DataFrame is empty. Not saving to database.")
        return
        
    try:
        from sqlalchemy import create_engine
        engine = create_engine(db_url)
        # Using if_exists="append" assuming the table might already exist
        df.to_sql(table_name, engine, if_exists="append", index=False)
        logger.info(f"Successfully inserted {len(df)} records into {table_name}")
    except ImportError:
        logger.error("SQLAlchemy or psycopg2-binary not installed. Cannot save to Postgres.")
    except Exception as e:
        logger.error(f"Error saving to Postgres: {e}")

if __name__ == "__main__":
    # --- Example usage for your migration prediction pipeline ---
    
    # 1. Configuration
    SPECIES = "Thunnus"  # Configurable for mackerel, sardine, etc.
    # WKT Polygon for Bay of Bengal / Tamil Nadu coastal waters roughly (long 78-82, lat 8-14)
    BENGAL_POLYGON = "POLYGON ((78 8, 82 8, 82 14, 78 14, 78 8))"
    START_DATE = "2010-01-01"
    END_DATE = "2023-12-31"
    
    logger.info(f"Running OBIS extraction for {SPECIES}")
    
    # 2. Extract Data
    raw_records = fetch_obis_occurrences(
        scientificname=SPECIES,
        geometry=BENGAL_POLYGON,
        startdate=START_DATE,
        enddate=END_DATE
    )
    
    # 3. Clean Data
    cleaned_df = clean_obis_data(raw_records)
    logger.info(f"Final cleaned dataset contains {len(cleaned_df)} records.")
    
    # 4. Save Data
    if not cleaned_df.empty:
        # Default: Save to CSV for easy inspection
        csv_path = f"obis_{SPECIES.lower()}_migration.csv"
        save_to_csv(cleaned_df, csv_path)
        
        # Optional: Save directly to your PostgreSQL database
        # (Since you have sqlalchemy and psycopg2-binary in your requirements.txt)
        # POSTGRES_URL = "postgresql+psycopg2://<user>:<password>@localhost/<dbname>"
        # save_to_postgres(cleaned_df, POSTGRES_URL, table_name="historical_migration_data")
