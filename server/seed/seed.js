/**
 * CivicSense Database Seed Script
 * Run with: node seed/seed.js  (from the server/ directory)
 *
 * Creates:
 *   - 1 citizen user  (supabaseUserId: 'seed-citizen-001')
 *   - 1 admin user    (supabaseUserId: 'seed-admin-001')
 *   - 20 realistic Indian city complaints
 *   - Notifications for resolved/in-progress complaints
 */

import 'dotenv/config';
import dns from 'dns';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Complaint from '../models/Complaint.js';
import Notification from '../models/Notification.js';

// ─── Seed Data ────────────────────────────────────────────────────────────────

const SEED_USERS = [
  {
    supabaseUserId: 'seed-citizen-001',
    name: 'Rahul Sharma',
    email: 'rahul.sharma@civicsense.test',
    phone: '+91-9876543210',
    role: 'citizen',
    avatar: '',
    isActive: true,
  },
  {
    supabaseUserId: 'seed-admin-001',
    name: 'Admin Officer',
    email: 'admin@civicsense.test',
    phone: '+91-9123456789',
    role: 'admin',
    avatar: '',
    isActive: true,
  },
];

const buildComplaints = (citizenId, adminId) => {
  const now = new Date();
  const daysAgo = (n) => new Date(now - n * 24 * 60 * 60 * 1000);

  const sampleImages = {
    garbage: [
      { url: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&w=1200&q=80', publicId: 'seed-garbage-1' },
      { url: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=80', publicId: 'seed-garbage-2' }
    ],
    pothole: [
      { url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=1200&q=80', publicId: 'seed-pothole-1' },
      { url: 'https://images.unsplash.com/photo-1584463699042-3e3cb8d23e20?auto=format&fit=crop&w=1200&q=80', publicId: 'seed-pothole-2' }
    ],
    water: [
      { url: 'https://images.unsplash.com/photo-1541888946425-d0fbb18f15f7?auto=format&fit=crop&w=1200&q=80', publicId: 'seed-water-1' }
    ],
    drainage: [
      { url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80', publicId: 'seed-drain-1' }
    ],
    lighting: [
      { url: 'https://images.unsplash.com/photo-1508873696983-2df5293cb32f?auto=format&fit=crop&w=1200&q=80', publicId: 'seed-light-1' }
    ],
    electricity: [
      { url: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1200&q=80', publicId: 'seed-elec-1' }
    ],
    resolvedProof: [
      { url: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=80', publicId: 'seed-clean-1' }
    ]
  };

  return [
    // ── Mumbai ──────────────────────────────────────────────────────────────
    {
      complaintId: 'CS-2024-MUM-00001',
      title: 'Garbage not collected for 5 days in Andheri West',
      description:
        'Municipal garbage trucks have not visited our area for the past 5 days. Waste is overflowing onto the street and causing a foul smell. Residents are extremely disturbed and there is a health hazard risk.',
      category: 'Garbage & Sanitation',
      locationName: 'Andheri West, Mumbai',
      location: { type: 'Point', coordinates: [72.8323, 19.1136] },
      latitude: 19.1136,
      longitude: 72.8323,
      priority: 'High',
      status: 'Resolved',
      images: sampleImages.garbage,
      resolutionImages: sampleImages.resolvedProof,
      userId: citizenId,
      assignedDepartment: 'Sanitation',
      adminRemarks: 'Garbage collection resumed. Ward cleaning team cleared the entire corner.',
      supportCount: 34,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(10) },
        { status: 'In Progress', updatedBy: adminId, remark: 'Sanitation team dispatched', timestamp: daysAgo(8) },
        { status: 'Resolved', updatedBy: adminId, remark: 'Issue resolved. Garbage collected.', timestamp: daysAgo(5) },
      ],
      createdAt: daysAgo(10),
    },
    {
      complaintId: 'CS-2024-MUM-00002',
      title: 'Large pothole on SV Road near Borivali station',
      description:
        'There is a massive pothole approximately 2 feet wide and 1 foot deep on SV Road just before Borivali station. Two bikes have already skidded due to this. Urgent repair needed.',
      category: 'Roads & Potholes',
      locationName: 'SV Road, Borivali, Mumbai',
      location: { type: 'Point', coordinates: [72.8561, 19.2307] },
      latitude: 19.2307,
      longitude: 72.8561,
      priority: 'Critical',
      status: 'In Progress',
      images: sampleImages.pothole,
      userId: citizenId,
      assignedDepartment: 'Roads & Infrastructure',
      adminRemarks: 'Road repair crew scheduled for this week.',
      supportCount: 87,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(7) },
        { status: 'In Progress', updatedBy: adminId, remark: 'Road repair crew scheduled', timestamp: daysAgo(3) },
      ],
      createdAt: daysAgo(7),
    },
    {
      complaintId: 'CS-2024-MUM-00003',
      title: 'No water supply for 3 days in Powai',
      description:
        'Our building in Powai has had zero water supply for the last 3 days. Building management contacted MCGM but no response. Over 200 residents are affected.',
      category: 'Water Supply',
      locationName: 'Powai, Mumbai',
      location: { type: 'Point', coordinates: [72.9060, 19.1176] },
      latitude: 19.1176,
      longitude: 72.9060,
      priority: 'Critical',
      status: 'Resolved',
      images: sampleImages.water,
      resolutionImages: sampleImages.resolvedProof,
      userId: citizenId,
      assignedDepartment: 'Water Supply',
      adminRemarks: 'Pipe replacement completed. Supply restored.',
      supportCount: 120,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(12) },
        { status: 'Under Review', updatedBy: adminId, remark: 'Water department inspecting', timestamp: daysAgo(10) },
        { status: 'In Progress', updatedBy: adminId, remark: 'Pipe replacement in progress', timestamp: daysAgo(8) },
        { status: 'Resolved', updatedBy: adminId, remark: 'Supply restored', timestamp: daysAgo(6) },
      ],
      createdAt: daysAgo(12),
    },
    {
      complaintId: 'CS-2024-MUM-00004',
      title: 'Overflowing manhole causing road flooding in Kurla',
      description:
        'The manhole cover at Kurla LBS Road has been broken for weeks. During light rain the road floods completely making it impassable for pedestrians and vehicles. Immediate action required.',
      category: 'Drainage & Sewage',
      locationName: 'LBS Road, Kurla, Mumbai',
      location: { type: 'Point', coordinates: [72.8777, 19.0728] },
      latitude: 19.0728,
      longitude: 72.8777,
      priority: 'High',
      status: 'Pending',
      images: sampleImages.drainage,
      userId: citizenId,
      assignedDepartment: '',
      adminRemarks: '',
      supportCount: 45,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(2) },
      ],
      createdAt: daysAgo(2),
    },
    {
      complaintId: 'CS-2024-MUM-00005',
      title: 'Street light not working for 2 weeks in Malad East',
      description:
        'Three consecutive street lights on M.G. Road, Malad East have been non-functional for 2 weeks. The area becomes very dark after 8 PM and there have been reports of chain snatching incidents.',
      category: 'Street Lighting',
      locationName: 'MG Road, Malad East, Mumbai',
      location: { type: 'Point', coordinates: [72.8656, 19.1859] },
      latitude: 19.1859,
      longitude: 72.8656,
      priority: 'High',
      status: 'Under Review',
      images: sampleImages.lighting,
      userId: citizenId,
      assignedDepartment: 'Electricity',
      adminRemarks: 'Electrical team sent for inspection.',
      supportCount: 23,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(5) },
        { status: 'Under Review', updatedBy: adminId, remark: 'Electrical team inspecting', timestamp: daysAgo(2) },
      ],
      createdAt: daysAgo(5),
    },

    // ── Delhi ────────────────────────────────────────────────────────────────
    {
      complaintId: 'CS-2024-DEL-00001',
      title: 'Open electrical wires hanging near children\'s park in Dwarka',
      description:
        'Exposed 240V electrical wires are dangling from a broken pole at the entrance of Sector 10 park in Dwarka. Children play here every evening. This is an extreme danger.',
      category: 'Electricity',
      locationName: 'Sector 10, Dwarka, New Delhi',
      location: { type: 'Point', coordinates: [77.0266, 28.5986] },
      latitude: 28.5986,
      longitude: 77.0266,
      priority: 'Critical',
      status: 'Resolved',
      userId: citizenId,
      assignedDepartment: 'Electricity',
      adminRemarks: 'BSES team repaired the pole and secured all wires. Park is safe now.',
      supportCount: 156,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(15) },
        { status: 'In Progress', updatedBy: adminId, remark: 'BSES team dispatched on priority', timestamp: daysAgo(14) },
        { status: 'Resolved', updatedBy: adminId, remark: 'Wires secured, pole replaced', timestamp: daysAgo(13) },
      ],
      createdAt: daysAgo(15),
    },
    {
      complaintId: 'CS-2024-DEL-00002',
      title: 'Garbage dumping near Rohini market causing disease',
      description:
        'An unauthorized garbage dump has sprung up behind the Rohini Sector 3 market. Municipal trucks dump here but never clean. Flies and mosquitoes have increased. Residents fear dengue outbreak.',
      category: 'Garbage & Sanitation',
      locationName: 'Sector 3, Rohini, New Delhi',
      location: { type: 'Point', coordinates: [77.0905, 28.7154] },
      latitude: 28.7154,
      longitude: 77.0905,
      priority: 'High',
      status: 'In Progress',
      userId: citizenId,
      assignedDepartment: 'Sanitation',
      adminRemarks: 'Sanitation department has acknowledged and is clearing the dump site.',
      supportCount: 67,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(9) },
        { status: 'In Progress', updatedBy: adminId, remark: 'Clearance operation started', timestamp: daysAgo(4) },
      ],
      createdAt: daysAgo(9),
    },
    {
      complaintId: 'CS-2024-DEL-00003',
      title: 'Road completely broken on Ring Road near Lajpat Nagar',
      description:
        'A significant stretch (~150m) of Ring Road near Lajpat Nagar flyover has multiple potholes and cracks. The road surface has crumbled causing daily traffic jams and vehicle damage.',
      category: 'Roads & Potholes',
      locationName: 'Ring Road, Lajpat Nagar, New Delhi',
      location: { type: 'Point', coordinates: [77.2440, 28.5677] },
      latitude: 28.5677,
      longitude: 77.2440,
      priority: 'High',
      status: 'Pending',
      userId: citizenId,
      assignedDepartment: '',
      adminRemarks: '',
      supportCount: 203,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(1) },
      ],
      createdAt: daysAgo(1),
    },
    {
      complaintId: 'CS-2024-DEL-00004',
      title: 'Park in Saket completely neglected, benches broken',
      description:
        'The community park at Saket Block D has not been maintained in months. Benches are broken, grass is overgrown, lights are not working, and the area has become unsafe at night.',
      category: 'Parks & Recreation',
      locationName: 'Block D, Saket, New Delhi',
      location: { type: 'Point', coordinates: [77.2167, 28.5244] },
      latitude: 28.5244,
      longitude: 77.2167,
      priority: 'Medium',
      status: 'Rejected',
      userId: citizenId,
      assignedDepartment: 'General Administration',
      adminRemarks: 'Park maintenance falls under Delhi Development Authority (DDA). Please file a complaint with DDA directly.',
      supportCount: 18,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(20) },
        { status: 'Rejected', updatedBy: adminId, remark: 'Jurisdiction of DDA, not municipal corp', timestamp: daysAgo(15) },
      ],
      createdAt: daysAgo(20),
    },
    {
      complaintId: 'CS-2024-DEL-00005',
      title: 'Sewage water mixing with drinking water supply in Janakpuri',
      description:
        'Residents of Janakpuri C block are receiving sewage-contaminated water from taps. The water smells foul and is yellowish. Several children have fallen ill. This requires urgent investigation.',
      category: 'Drainage & Sewage',
      locationName: 'C Block, Janakpuri, New Delhi',
      location: { type: 'Point', coordinates: [77.0781, 28.6219] },
      latitude: 28.6219,
      longitude: 77.0781,
      priority: 'Critical',
      status: 'Under Review',
      userId: citizenId,
      assignedDepartment: 'Drainage',
      adminRemarks: 'Water sample collected. Lab results awaited. Temporary supply via tanker arranged.',
      supportCount: 89,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(6) },
        { status: 'Under Review', updatedBy: adminId, remark: 'Water sample sent to lab', timestamp: daysAgo(4) },
      ],
      createdAt: daysAgo(6),
    },

    // ── Bangalore ────────────────────────────────────────────────────────────
    {
      complaintId: 'CS-2024-BLR-00001',
      title: 'Massive pothole swallowed scooter in Koramangala',
      description:
        'A scooter fell into a huge pothole on 5th Block Road, Koramangala last evening. The rider suffered minor injuries. This pothole is at least 3 feet wide and 2 feet deep. Extremely dangerous.',
      category: 'Roads & Potholes',
      locationName: '5th Block, Koramangala, Bengaluru',
      location: { type: 'Point', coordinates: [77.6245, 12.9279] },
      latitude: 12.9279,
      longitude: 77.6245,
      priority: 'Critical',
      status: 'In Progress',
      userId: citizenId,
      assignedDepartment: 'Roads & Infrastructure',
      adminRemarks: 'BBMP road gang assigned. Work starts tomorrow.',
      supportCount: 312,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(4) },
        { status: 'In Progress', updatedBy: adminId, remark: 'BBMP crew assigned', timestamp: daysAgo(2) },
      ],
      createdAt: daysAgo(4),
    },
    {
      complaintId: 'CS-2024-BLR-00002',
      title: 'Garbage piling up in HSR Layout park area',
      description:
        'The green belt area near Sector 3 HSR Layout has been turned into an illegal dumping ground. Construction debris and household garbage are being dumped regularly. Stray animals rummage through it.',
      category: 'Garbage & Sanitation',
      locationName: 'Sector 3, HSR Layout, Bengaluru',
      location: { type: 'Point', coordinates: [77.6405, 12.9121] },
      latitude: 12.9121,
      longitude: 77.6405,
      priority: 'High',
      status: 'Resolved',
      userId: citizenId,
      assignedDepartment: 'Sanitation',
      adminRemarks: 'Area cleared and barricades installed to prevent further dumping.',
      supportCount: 55,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(18) },
        { status: 'In Progress', updatedBy: adminId, remark: 'Clearance team deployed', timestamp: daysAgo(14) },
        { status: 'Resolved', updatedBy: adminId, remark: 'Area cleared, barricades placed', timestamp: daysAgo(10) },
      ],
      createdAt: daysAgo(18),
    },
    {
      complaintId: 'CS-2024-BLR-00003',
      title: 'Water logging in Indiranagar 12th Main every monsoon',
      description:
        'The 12th main road in Indiranagar gets flooded knee-deep every time it rains. Storm drains are blocked with construction debris. Roads remain waterlogged for 2-3 days disrupting all traffic.',
      category: 'Drainage & Sewage',
      locationName: '12th Main Road, Indiranagar, Bengaluru',
      location: { type: 'Point', coordinates: [77.6417, 12.9718] },
      latitude: 12.9718,
      longitude: 77.6417,
      priority: 'High',
      status: 'Pending',
      userId: citizenId,
      assignedDepartment: '',
      adminRemarks: '',
      supportCount: 76,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(3) },
      ],
      createdAt: daysAgo(3),
    },
    {
      complaintId: 'CS-2024-BLR-00004',
      title: 'Power outage every day for 4 hours in Whitefield',
      description:
        'Residents of Whitefield Main Road extension face a 4-hour power cut every day between 2 PM and 6 PM for the past 2 weeks. BESCOM has not provided any explanation. Work-from-home employees are severely affected.',
      category: 'Electricity',
      locationName: 'Whitefield Main Road, Bengaluru',
      location: { type: 'Point', coordinates: [77.7480, 12.9698] },
      latitude: 12.9698,
      longitude: 77.7480,
      priority: 'High',
      status: 'In Progress',
      userId: citizenId,
      assignedDepartment: 'Electricity',
      adminRemarks: 'BESCOM transformer upgrade in progress. Should be resolved by weekend.',
      supportCount: 98,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(8) },
        { status: 'In Progress', updatedBy: adminId, remark: 'Transformer upgrade underway', timestamp: daysAgo(3) },
      ],
      createdAt: daysAgo(8),
    },
    {
      complaintId: 'CS-2024-BLR-00005',
      title: 'Noise pollution from construction at 2AM in Marathahalli',
      description:
        'A construction site near Marathahalli bridge is operating heavy machinery at 2 AM violating noise pollution norms and BBMP timing rules. Sleep of hundreds of families is being disrupted every night.',
      category: 'Noise Pollution',
      locationName: 'Near Marathahalli Bridge, Bengaluru',
      location: { type: 'Point', coordinates: [77.7013, 12.9591] },
      latitude: 12.9591,
      longitude: 77.7013,
      priority: 'Medium',
      status: 'Under Review',
      userId: citizenId,
      assignedDepartment: 'General Administration',
      adminRemarks: 'Notice issued to contractor. Monitoring underway.',
      supportCount: 41,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(5) },
        { status: 'Under Review', updatedBy: adminId, remark: 'Notice issued to contractor', timestamp: daysAgo(2) },
      ],
      createdAt: daysAgo(5),
    },

    // ── Mixed cities ─────────────────────────────────────────────────────────
    {
      complaintId: 'CS-2024-HYD-00001',
      title: 'No water supply in Banjara Hills for over a week',
      description:
        'Road No. 12, Banjara Hills has been without piped water for 8 days. The GHMC helpline goes unanswered. Residents are spending thousands on water tankers.',
      category: 'Water Supply',
      locationName: 'Road No. 12, Banjara Hills, Hyderabad',
      location: { type: 'Point', coordinates: [78.4483, 17.4156] },
      latitude: 17.4156,
      longitude: 78.4483,
      priority: 'Critical',
      status: 'Pending',
      userId: citizenId,
      assignedDepartment: '',
      adminRemarks: '',
      supportCount: 134,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(1) },
      ],
      createdAt: daysAgo(1),
    },
    {
      complaintId: 'CS-2024-CHE-00001',
      title: 'Broken street lights on ECR causing accidents at night',
      description:
        'Multiple street lights on East Coast Road between Injambakkam and Akkarai are broken. This 2km stretch is pitch dark at night. There have been 3 accidents in the past month on this stretch.',
      category: 'Street Lighting',
      locationName: 'ECR, Injambakkam, Chennai',
      location: { type: 'Point', coordinates: [80.2538, 12.9065] },
      latitude: 12.9065,
      longitude: 80.2538,
      priority: 'Critical',
      status: 'Resolved',
      userId: citizenId,
      assignedDepartment: 'Electricity',
      adminRemarks: 'All 8 street lights replaced. LED lights installed.',
      supportCount: 88,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(22) },
        { status: 'In Progress', updatedBy: adminId, remark: 'Lights being replaced', timestamp: daysAgo(18) },
        { status: 'Resolved', updatedBy: adminId, remark: 'All 8 lights replaced with LED', timestamp: daysAgo(14) },
      ],
      createdAt: daysAgo(22),
    },
    {
      complaintId: 'CS-2024-KOL-00001',
      title: 'Road cave-in swallowed car in Salt Lake',
      description:
        'A section of road in Sector V Salt Lake caved in suddenly swallowing an entire car. The car owner escaped but the road has a 10-foot deep cavity. The area has been cordoned off but not repaired.',
      category: 'Roads & Potholes',
      locationName: 'Sector V, Salt Lake, Kolkata',
      location: { type: 'Point', coordinates: [88.4290, 22.5726] },
      latitude: 22.5726,
      longitude: 88.4290,
      priority: 'Critical',
      status: 'In Progress',
      userId: citizenId,
      assignedDepartment: 'Roads & Infrastructure',
      adminRemarks: 'Emergency repair team deployed. Road will be closed for 7 days for full restoration.',
      supportCount: 267,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(3) },
        { status: 'In Progress', updatedBy: adminId, remark: 'Emergency repair team on site', timestamp: daysAgo(2) },
      ],
      createdAt: daysAgo(3),
    },
    {
      complaintId: 'CS-2024-PUN-00001',
      title: 'Garbage bins not emptied in FC Road Pune for 1 week',
      description:
        'The large garbage collection bins on Fergusson College Road have not been emptied for 7 days. Garbage is spilling onto the footpath. The stench is unbearable, especially near food stalls.',
      category: 'Garbage & Sanitation',
      locationName: 'FC Road, Shivajinagar, Pune',
      location: { type: 'Point', coordinates: [73.8400, 18.5204] },
      latitude: 18.5204,
      longitude: 73.8400,
      priority: 'Medium',
      status: 'Pending',
      userId: citizenId,
      assignedDepartment: '',
      adminRemarks: '',
      supportCount: 29,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(2) },
      ],
      createdAt: daysAgo(2),
    },
    {
      complaintId: 'CS-2024-AMD-00001',
      title: 'Drinking water supply pipeline leaking in Navrangpura',
      description:
        'A major water supply pipeline under Navrangpura CG Road has been leaking for 5 days. Thousands of litres of water are being wasted daily. The leakage has also damaged road surface.',
      category: 'Water Supply',
      locationName: 'CG Road, Navrangpura, Ahmedabad',
      location: { type: 'Point', coordinates: [72.5714, 23.0225] },
      latitude: 23.0225,
      longitude: 72.5714,
      priority: 'High',
      status: 'Resolved',
      userId: citizenId,
      assignedDepartment: 'Water Supply',
      adminRemarks: 'Pipeline repaired. Road restoration also completed.',
      supportCount: 62,
      statusHistory: [
        { status: 'Pending', updatedBy: citizenId, remark: 'Complaint submitted', timestamp: daysAgo(14) },
        { status: 'In Progress', updatedBy: adminId, remark: 'Repair crew on site', timestamp: daysAgo(12) },
        { status: 'Resolved', updatedBy: adminId, remark: 'Pipeline and road repaired', timestamp: daysAgo(9) },
      ],
      createdAt: daysAgo(14),
    },
  ];
};

// ─── Seed Function ────────────────────────────────────────────────────────────

async function seed() {
  try {
    console.log('\n🌱 CivicSense Database Seed Starting...\n');

    // Connect
    if (process.env.MONGODB_URI?.startsWith('mongodb+srv://')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing seed data
    await Promise.all([
      User.deleteMany({ supabaseUserId: { $in: ['seed-citizen-001', 'seed-admin-001'] } }),
      Complaint.deleteMany({ complaintId: { $regex: /^CS-2024-(MUM|DEL|BLR|HYD|CHE|KOL|PUN|AMD)-/ } }),
    ]);
    console.log('🧹 Cleared previous seed data');

    // Create users
    const [citizen, admin] = await User.insertMany(SEED_USERS);
    console.log(`👤 Created citizen: ${citizen.email}`);
    console.log(`👤 Created admin  : ${admin.email}`);

    // Create complaints
    const complaints = buildComplaints(citizen._id, admin._id);
    const inserted = await Complaint.insertMany(complaints);
    console.log(`📋 Created ${inserted.length} complaints`);

    // Create notifications for Resolved/In Progress complaints
    const notifs = inserted
      .filter((c) => ['Resolved', 'In Progress', 'Under Review'].includes(c.status))
      .map((c) => ({
        userId: citizen._id,
        title: `Complaint ${c.status}`,
        message: `Your complaint ${c.complaintId} "${c.title}" is now ${c.status}.`,
        complaintId: c._id,
        complaintRef: c.complaintId,
        type: 'status_update',
        isRead: c.status === 'Resolved',
      }));

    await Notification.insertMany(notifs);
    console.log(`🔔 Created ${notifs.length} notifications`);

    // ── Instructions ─────────────────────────────────────────────────────────
    console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅  SEED COMPLETE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

To use these seed users with your Supabase project:

1. CREATE REAL SUPABASE USERS
   In Supabase Dashboard → Authentication → Users, create:
     Citizen:  rahul.sharma@civicsense.test  (any password)
     Admin:    admin@civicsense.test         (any password)

2. UPDATE SEED USER IDs
   After creating Supabase users, copy their UUIDs and run:

   db.users.updateOne(
     { email: "rahul.sharma@civicsense.test" },
     { $set: { supabaseUserId: "<citizen-supabase-uuid>" } }
   )
   db.users.updateOne(
     { email: "admin@civicsense.test" },
     { $set: { supabaseUserId: "<admin-supabase-uuid>" } }
   )

3. ASSIGN ADMIN ROLE VIA SERVICE ROLE KEY
   Use the Supabase service-role key to set app_metadata:

   const { data } = await supabaseAdmin.auth.admin.updateUserById(
     '<admin-supabase-uuid>',
     { app_metadata: { role: 'admin' } }
   );

4. OR — update the MongoDB user role directly:
   db.users.updateOne(
     { email: "admin@civicsense.test" },
     { $set: { role: "admin" } }
   )

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB\n');
  }
}

seed();
