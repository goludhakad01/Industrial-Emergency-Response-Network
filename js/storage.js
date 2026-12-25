/* =========================================================
   LocalStorage Data Store for Industrial Emergency Response Network
   ========================================================= */

const STORAGE_KEYS = {
  REQUESTS: "iern_emergency_requests_v1",
  TECHNICIANS: "iern_technicians_v1",
  ACTIVE_REQUEST_ID: "iern_active_request_id_v1"
};

const SEED_TECHNICIANS = [
  {
    id: "TECH-101",
    name: "Marcus Vance",
    specialty: "CNC & Precision Machining",
    skills: ["CNC", "Spindle", "Servo", "Hydraulics"],
    location: "Detroit Industrial Zone",
    distanceKm: 4.2,
    etaMinutes: 14,
    rating: 4.9,
    completedJobs: 142,
    available: true,
    certifications: "ISO 9001, Fanuc Master"
  },
  {
    id: "TECH-102",
    name: "Elena Rostova",
    specialty: "PLC & Industrial Automation",
    skills: ["PLC", "SCADA", "Robotics", "Electrical"],
    location: "North Sector Tech Park",
    distanceKm: 6.8,
    etaMinutes: 19,
    rating: 4.95,
    completedJobs: 189,
    available: true,
    certifications: "Siemens S7, Allen-Bradley"
  },
  {
    id: "TECH-103",
    name: "Devon Brooks",
    specialty: "High-Pressure Hydraulics & Pneumatics",
    skills: ["Hydraulics", "Pneumatics", "Presses", "Valves"],
    location: "East River Manufacturing",
    distanceKm: 9.1,
    etaMinutes: 24,
    rating: 4.8,
    completedJobs: 98,
    available: true,
    certifications: "IFPS Certified"
  },
  {
    id: "TECH-104",
    name: "Priya Nair",
    specialty: "High-Voltage & Switchgear",
    skills: ["Electrical", "Transformers", "VFD", "PLC"],
    location: "Metro Power Corridor",
    distanceKm: 11.5,
    etaMinutes: 28,
    rating: 4.85,
    completedJobs: 116,
    available: false,
    certifications: "NFPA 70E, Master Electrician"
  },
  {
    id: "TECH-105",
    name: "Carlos Mendez",
    specialty: "HVAC, Chillers & Boilers",
    skills: ["HVAC", "Chillers", "Boilers", "Thermal"],
    location: "Southport Logistics Hub",
    distanceKm: 7.4,
    etaMinutes: 21,
    rating: 4.75,
    completedJobs: 84,
    available: true,
    certifications: "EPA Universal, ASME"
  }
];

const SEED_REQUESTS = [
  {
    id: "REQ-4091",
    factoryName: "Apex Stamping Plant #3",
    contactName: "Sarah Jenkins",
    equipmentType: "Hydraulics",
    machineModel: "Schuler 800T Hydraulic Press",
    severity: "Critical",
    location: "Detroit Industrial Zone",
    description: "Main hydraulic manifold pressure drop; line halted.",
    status: "Open",
    assignedTechId: null,
    createdAt: "2026-12-08T00:45:00"
  },
  {
    id: "REQ-4090",
    factoryName: "Vanguard Robotics Assembly",
    contactName: "Tomoko Sato",
    equipmentType: "PLC",
    machineModel: "Siemens S7-1500 Line Controller",
    severity: "High",
    location: "North Sector Tech Park",
    description: "Intermittent Profinet fault on conveyor cell 4.",
    status: "Dispatched",
    assignedTechId: "TECH-102",
    createdAt: "2026-12-07T23:15:00"
  },
  {
    id: "REQ-4089",
    factoryName: "Midwest Precision Gears",
    contactName: "David Miller",
    equipmentType: "CNC",
    machineModel: "Haas VF-4SS 5-Axis",
    severity: "Medium",
    location: "East River Manufacturing",
    description: "Spindle encoder alarm 108 during tool change.",
    status: "Resolved",
    assignedTechId: "TECH-101",
    createdAt: "2026-12-07T18:30:00"
  }
];

function initStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.TECHNICIANS)) {
    localStorage.setItem(STORAGE_KEYS.TECHNICIANS, JSON.stringify(SEED_TECHNICIANS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.REQUESTS)) {
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(SEED_REQUESTS));
  }
}

function getTechnicians() {
  initStorage();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.TECHNICIANS)) || [];
}

function saveTechnicians(techs) {
  localStorage.setItem(STORAGE_KEYS.TECHNICIANS, JSON.stringify(techs));
}

function getRequests() {
  initStorage();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.REQUESTS)) || [];
}

function saveRequests(reqs) {
  localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(reqs));
}

function addEmergencyRequest(data) {
  const requests = getRequests();
  const uniqueSuffix = Date.now().toString().slice(-4) + Math.floor(10 + Math.random() * 89);
  const newReq = {
    id: "REQ-" + uniqueSuffix,
    factoryName: data.factoryName,
    location: data.location,
    contactNumber: data.contactNumber || "",
    contactName: data.contactName || data.contactNumber || "",
    machineType: data.machineType || "",
    equipmentType: data.requiredSkill || data.equipmentType || "",
    requiredSkill: data.requiredSkill || data.equipmentType || "",
    machineModel: data.machineType || data.machineModel || "",
    severity: data.severity,
    description: data.description,
    status: "Pending",
    assignedTechId: null,
    createdAt: new Date().toISOString()
  };
  requests.unshift(newReq);
  saveRequests(requests);
  localStorage.setItem(STORAGE_KEYS.ACTIVE_REQUEST_ID, newReq.id);
  return newReq;
}

function setActiveRequestId(id) {
  localStorage.setItem(STORAGE_KEYS.ACTIVE_REQUEST_ID, id);
}

function getActiveRequest() {
  const id = localStorage.getItem(STORAGE_KEYS.ACTIVE_REQUEST_ID);
  const requests = getRequests();
  return requests.find(r => r.id === id) || requests[0] || null;
}

function assignTechnicianToRequest(requestId, techId) {
  const requests = getRequests();
  const req = requests.find(r => r.id === requestId);
  if (req) {
    req.assignedTechId = techId;
    req.status = "Dispatched";
    saveRequests(requests);
  }
}

function updateRequestStatus(requestId, newStatus) {
  const requests = getRequests();
  const req = requests.find(r => r.id === requestId);
  if (req) {
    req.status = newStatus;
    saveRequests(requests);
  }
}

function toggleTechnicianAvailability(techId) {
  const techs = getTechnicians();
  const tech = techs.find(t => t.id === techId);
  if (tech) {
    tech.available = !tech.available;
    saveTechnicians(techs);
  }
  return tech;
}
