import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/vessels';

export interface DataDockedVessel {
  id: string;
  name: string;
  imo: string;
  mmsi: string;
  latitude: number;
  longitude: number;
  speed: number;
  course: number;
  heading: number;
  destination: string;
  lastPort: string;
  shipType: string;
  navigationalStatus: string;
  dataSource: string;
  positionReceived: string;
  updateTime: string;
}

export const fetchVesselsByArea = async (lat: number, lon: number, radius: number = 50): Promise<DataDockedVessel[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}`, {
      params: { lat, lon, radius }
    });
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      throw new Error('Data service authentication failed or insufficient credits.');
    } else if (error.response?.status === 429) {
      throw new Error('Data service rate limit reached. Retrying later.');
    } else {
      throw new Error('Unable to retrieve vessel data.');
    }
  }
};

export const fetchVesselLocation = async (imoOrMmsi: string): Promise<DataDockedVessel> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/location`, {
      params: { imo_or_mmsi: imoOrMmsi }
    });
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 404) {
      // Try Demo Search
      try {
        const demoRes = await axios.get(`http://localhost:8000/api/demo/vessels/search`, {
           params: { query: imoOrMmsi }
        });
        const v = demoRes.data;
        return {
           id: v.id || v.vessel_id,
           mmsi: v.mmsi,
           imo: v.imo,
           name: v.name,
           latitude: v.latitude,
           longitude: v.longitude,
           speed: v.speed,
           course: v.course,
           heading: v.heading,
           destination: v.destination || v.vessel_destination || '',
           lastPort: v.last_port || v.lastPort || '',
           shipType: v.vessel_type,
           navigationalStatus: v.navigational_status || v.navigationalStatus || '',
           dataSource: v.data_source || v.source || v.dataSource || '',
           positionReceived: v.position_received || v.timestamp || v.positionReceived || '',
           updateTime: v.update_time || v.timestamp || v.updateTime || '',
           synthetic: v.synthetic,
           source: v.source,
           flag: v.flag,
           region: v.region
        } as DataDockedVessel;
      } catch (demoError) {
        throw new Error('Vessel not found.');
      }
    } else if (error.response?.status === 401 || error.response?.status === 403) {
      throw new Error('Data service authentication failed or insufficient credits.');
    } else if (error.response?.status === 429) {
      throw new Error('Data service rate limit reached. Retrying later.');
    } else {
      throw new Error('Unable to retrieve vessel data.');
    }
  }
};

export const fetchCredits = async (): Promise<{ credits: number }> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/credits`);
    return response.data;
  } catch (error) {
    throw new Error('Unable to fetch credits.');
  }
};
