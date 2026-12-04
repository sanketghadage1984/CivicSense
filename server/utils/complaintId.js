import Complaint from '../models/Complaint.js';

/**
 * City code map: if locationName contains a known city keyword, use its prefix.
 */
const CITY_MAP = [
  { keywords: ['mumbai', 'bombay', 'thane', 'navi mumbai'], code: 'MUM' },
  { keywords: ['delhi', 'new delhi', 'nd', 'dwarka', 'rohini', 'noida', 'gurgaon'], code: 'DEL' },
  { keywords: ['bangalore', 'bengaluru'], code: 'BLR' },
  { keywords: ['hyderabad', 'secunderabad'], code: 'HYD' },
  { keywords: ['chennai', 'madras'], code: 'CHE' },
  { keywords: ['kolkata', 'calcutta'], code: 'KOL' },
  { keywords: ['pune'], code: 'PUN' },
  { keywords: ['ahmedabad'], code: 'AMD' },
  { keywords: ['jaipur'], code: 'JAI' },
  { keywords: ['lucknow'], code: 'LKO' },
  { keywords: ['surat'], code: 'SUR' },
  { keywords: ['nagpur'], code: 'NGP' },
  { keywords: ['indore'], code: 'IND' },
  { keywords: ['bhopal'], code: 'BHO' },
  { keywords: ['patna'], code: 'PAT' },
  { keywords: ['chandigarh'], code: 'CHD' },
  { keywords: ['kochi', 'cochin'], code: 'KOC' },
  { keywords: ['visakhapatnam', 'vizag'], code: 'VZG' },
];

/**
 * Derive a 3-letter city code from the locationName string.
 * Falls back to 'IND' if no match.
 */
const getCityCode = (locationName = '') => {
  const lower = locationName.toLowerCase();
  for (const entry of CITY_MAP) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return entry.code;
    }
  }
  return 'IND';
};

/**
 * Generate a human-readable complaint ID.
 * Format: CS-<YEAR>-<CITY>-<5-digit-counter>
 * Example: CS-2024-MUM-00001
 *
 * @param {string} locationName - The location name from the complaint
 * @returns {Promise<string>} - Generated complaint ID
 */
export const generateComplaintId = async (locationName = '') => {
  const year = new Date().getFullYear();
  const cityCode = getCityCode(locationName);

  // Count total complaints to derive next sequence number
  const count = await Complaint.countDocuments();
  const counter = String(count + 1).padStart(5, '0');

  return `CS-${year}-${cityCode}-${counter}`;
};
