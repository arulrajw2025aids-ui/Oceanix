import pandas as pd
import os

DATASET_PATH = r'c:\Users\arul8\OneDrive\Documents\Marine-Vessel-Management-System-main\data\fish_migration_200_species_dataset.csv'

def fix_longitude(lat, lon):
    if 8.0 <= lat <= 22.0:
        if 72.5 <= lon <= 80.5:
            if lon > 77.0:
                return 80.8 + (lon - 77.0) * 0.5
            else:
                return 72.0 - (77.0 - lon) * 0.5
    if 6.0 <= lat < 8.0 and 79.0 <= lon <= 82.0:
        return 82.5 + (lon - 79.0) * 0.5
    return lon

def main():
    print("Reading dataset...")
    df = pd.read_csv(DATASET_PATH)
    original_coords = df[['latitude', 'longitude']].copy()
    
    df['longitude'] = df.apply(lambda row: fix_longitude(row['latitude'], row['longitude']), axis=1)
    
    changed = (df['longitude'] != original_coords['longitude']).sum()
    print(f"Fixed {changed} coordinates that were on land.")
    
    df.to_csv(DATASET_PATH, index=False)
    print("Saved fixed dataset.")

if __name__ == "__main__":
    main()
