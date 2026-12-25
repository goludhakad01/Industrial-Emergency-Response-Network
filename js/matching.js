/**
 * matching.js — Client-side multi-factor technician matching engine
 * Ranks technicians for a factory breakdown request based on:
 *   1. Equipment Category & Sub-Skill Match
 *   2. Safety Certification Compliance
 *   3. Geospatial Proximity (Haversine km) & Travel ETA
 *   4. Availability Status
 *   5. Urgency Priority Weighting (CRITICAL, HIGH, MEDIUM)
 */

(function (global) {
  const URGENCY_WEIGHTS = {
  CRITICAL: { proximity: 0.35, availability: 0.30, skill: 0.25, reliability: 0.10 },
  HIGH: { skill: 0.35, proximity: 0.30, availability: 0.20, reliability: 0.15 },
  MEDIUM: { skill: 0.45, reliability: 0.25, proximity: 0.15, availability: 0.15 },
};

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

  function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

  function estimateEtaMinutes(distanceKm, availability, busyRemaining = 0) {
  const roadKm = distanceKm * 1.28;
  const driveMins = Math.max(5, Math.round((roadKm / 50) * 60));
  const prepMins = availability === 'STANDBY' ? 10 : 4;
  const waitMins = availability === 'BUSY' ? Number(busyRemaining || 20) : 0;
  return driveMins + prepMins + waitMins;
}

  function rankTechniciansForRequest(request, technicians) {
  const weights = URGENCY_WEIGHTS[request.urgency] || URGENCY_WEIGHTS.HIGH;
  const reqCategory = (request.equipmentCategory || '').toLowerCase();
  const reqSkills = (request.requiredSkills || []).map((s) => s.toLowerCase());
  const reqCerts = request.requiredCerts || [];

  const matches = technicians.map((tech) => {
    const distanceKm = calculateDistanceKm(
      request.lat,
      request.lng,
      tech.lat,
      tech.lng
    );
    const etaMinutes = estimateEtaMinutes(
      distanceKm,
      tech.availability,
      tech.busyMinutesRemaining
    );

    // 1. Skill & Specialty Match
    const techSkillsLower = (tech.skills || []).map((s) => s.toLowerCase());
    const techSpecsLower = (tech.specialties || []).map((s) => s.toLowerCase());
    const categoryMatch = techSkillsLower.some(
      (s) => s === reqCategory || s.includes(reqCategory) || reqCategory.includes(s)
    );

    let matchedSubSkills = 0;
    for (const sk of reqSkills) {
      if (
        techSkillsLower.some((ts) => ts.includes(sk) || sk.includes(ts)) ||
        techSpecsLower.some((sp) => sp.includes(sk) || sk.includes(sp))
      ) {
        matchedSubSkills += 1;
      }
    }
    const subRatio =
      reqSkills.length > 0 ? matchedSubSkills / reqSkills.length : categoryMatch ? 1 : 0;

    let skillScore = 15;
    if (categoryMatch) {
      skillScore = Math.min(100, 70 + Math.round(subRatio * 30));
    } else if (subRatio > 0) {
      skillScore = Math.round(subRatio * 60);
    }

    // 2. Proximity Score
    const distPart = Math.max(0, 100 - distanceKm * 1.45);
    const etaPart = Math.max(0, 100 - Math.max(0, etaMinutes - 8) * 1.15);
    const proximityScore = Math.round(distPart * 0.5 + etaPart * 0.5);

    // 3. Availability Score
    let availabilityScore = 0;
    if (tech.availability === 'AVAILABLE') availabilityScore = 100;
    else if (tech.availability === 'STANDBY') availabilityScore = 82;
    else if (tech.availability === 'BUSY') availabilityScore = 52;

    // 4. Reliability Score
    const reliabilityScore = Math.min(
      100,
      Math.round((tech.firstTimeFixRate || 90) * 0.6 + (tech.rating || 4.7) * 20 * 0.4)
    );

    // 5. Certification Gate
    const techCertsLower = (tech.certifications || []).map((c) => c.toLowerCase());
    const missingCerts = reqCerts.filter(
      (rc) => !techCertsLower.includes(rc.toLowerCase())
    );

    let totalScore =
      skillScore * weights.skill +
      proximityScore * weights.proximity +
      availabilityScore * weights.availability +
      reliabilityScore * weights.reliability;

    const warnings = [];
    if (missingCerts.length > 0) {
      totalScore -= 30;
      warnings.push(`Missing cert: ${missingCerts.join(', ')}`);
    }
    if (!categoryMatch && skillScore < 45) {
      totalScore -= 22;
      warnings.push('Primary discipline mismatch');
    }
    if (tech.availability === 'OFF_DUTY' || tech.availability === 'DISPATCHED') {
      totalScore = Math.min(totalScore, 24);
      warnings.push(
        tech.availability === 'DISPATCHED' ? 'Assigned to another breakdown' : 'Currently off duty'
      );
    } else if (tech.availability === 'BUSY') {
      warnings.push(`Finishes current task in ~${tech.busyMinutesRemaining || 20}m`);
    }

    const matchScore = Math.max(0, Math.min(99, Math.round(totalScore)));
    const isQualified = missingCerts.length === 0 && (categoryMatch || skillScore >= 50);
    const isDispatchable =
      tech.availability === 'AVAILABLE' ||
      tech.availability === 'STANDBY' ||
      tech.availability === 'BUSY';

    const downtimePerHr = Number(request.downtimeCostPerHour || 8000);
    const traditionalWaitHours = 36; // 1.5–3 day OEM repair wait benchmark
    const estimatedSavings = Math.max(
      0,
      Math.round(downtimePerHr * (traditionalWaitHours - etaMinutes / 60))
    );

    return {
      technician: tech,
      distanceKm,
      etaMinutes,
      matchScore,
      isQualified,
      isDispatchable,
      missingCerts,
      warnings,
      estimatedSavings,
      breakdown: {
        skill: skillScore,
        proximity: proximityScore,
        availability: availabilityScore,
        reliability: reliabilityScore,
      },
    };
  });

  return matches.sort((a, b) => {
    if (a.isDispatchable !== b.isDispatchable) return a.isDispatchable ? -1 : 1;
    if (a.isQualified !== b.isQualified) return a.isQualified ? -1 : 1;
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
      return a.etaMinutes - b.etaMinutes;
    });
  }

  global.IERN = global.IERN || {};
  global.IERN.MatchingEngine = {
    calculateDistanceKm,
    estimateEtaMinutes,
    rankTechniciansForRequest,
  };
})(window);
