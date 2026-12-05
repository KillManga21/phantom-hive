const express = require('express');
const db = require('../db');
const router = express.Router();

function distSql(latParam, lngParam, latCol, lngCol) {
  return `ROUND((6371 * acos(LEAST(1.0, GREATEST(-1.0,
    cos(radians(${latParam})) * cos(radians(${latCol})) *
    cos(radians(${lngCol}) - radians(${lngParam})) +
    sin(radians(${latParam})) * sin(radians(${latCol}))
  ))))::numeric, 1)`;
}

function resolveLink(rawUrl, fallbackQuery) {
  const trimmed = (rawUrl || '').trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return { resolved_url: trimmed, has_official_website: true };
  }
  const query = encodeURIComponent(`${fallbackQuery} South Africa`.trim());
  return {
    resolved_url: `https://www.google.com/search?q=${query}`,
    has_official_website: false
  };
}

router.get('/', async (req, res) => {
  const lat = parseFloat(req.query.lat) || -26.6736;
  const lng = parseFloat(req.query.lng) || 27.9319;
  const province = (req.query.province || 'Gauteng').trim();
  const search = (req.query.search || '').trim();

  const instDist = distSql('$1', '$2', 'i.latitude', 'i.longitude');
  const schoolDist = distSql('$1', '$2', 'h.latitude', 'h.longitude');
  const oppDist = distSql('$1', '$2', 'o.latitude', 'o.longitude');

  const [institutions, highSchools, opportunities] = await Promise.all([
    db.query(`
      SELECT i.*, p.qualification_name, p.min_grade, p.annual_fee_zar, p.duration_years,
        ${instDist} AS distance_km,
        CASE
          WHEN ${instDist} <= 50 THEN 'Local'
          WHEN LOWER(i.province) = LOWER($3) THEN 'Provincial'
          ELSE 'National'
        END AS scope_tier
      FROM programs p JOIN institutions i ON p.institution_id = i.id
      WHERE ($4 = '' OR LOWER(i.name || ' ' || i.city || ' ' || i.province || ' ' || p.qualification_name) LIKE LOWER('%' || $4 || '%'))
      ORDER BY
        CASE WHEN ${instDist} <= 50 THEN 1 WHEN LOWER(i.province) = LOWER($3) THEN 2 ELSE 3 END,
        distance_km ASC
      LIMIT 50
    `, [lat, lng, province, search]),

    db.query(`
      SELECT h.*,
        ${schoolDist} AS distance_km,
        CASE
          WHEN ${schoolDist} <= 50 THEN 'Local'
          WHEN LOWER(h.province) = LOWER($3) THEN 'Provincial'
          ELSE 'National'
        END AS scope_tier
      FROM high_schools h
      WHERE ($4 = '' OR LOWER(h.name || ' ' || h.city || ' ' || h.province || ' ' || COALESCE(h.focus_subjects,'')) LIKE LOWER('%' || $4 || '%'))
      ORDER BY
        CASE WHEN ${schoolDist} <= 50 THEN 1 WHEN LOWER(h.province) = LOWER($3) THEN 2 ELSE 3 END,
        distance_km ASC
      LIMIT 50
    `, [lat, lng, province, search]),

    db.query(`
      SELECT o.*,
        ${oppDist} AS distance_km,
        CASE
          WHEN ${oppDist} <= 50 THEN 'Local'
          WHEN LOWER(o.province) = LOWER($3) THEN 'Provincial'
          ELSE 'National'
        END AS scope_tier
      FROM opportunities o
      WHERE o.is_active = TRUE
        AND (o.closing_date IS NULL OR o.closing_date >= CURRENT_DATE)
        AND ($4 = '' OR LOWER(o.title || ' ' || o.organization || ' ' || o.city || ' ' || o.province || ' ' || o.opportunity_type) LIKE LOWER('%' || $4 || '%'))
      ORDER BY
        CASE WHEN ${oppDist} <= 50 THEN 1 WHEN LOWER(o.province) = LOWER($3) THEN 2 ELSE 3 END,
        distance_km ASC
      LIMIT 50
    `, [lat, lng, province, search])
  ]);

  const mappedInstitutions = institutions.rows.map(row => ({
    ...row,
    ...resolveLink(row.website_url, `${row.name} ${row.city || ''} ${row.province || ''} admissions`),
  }));

  const mappedSchools = highSchools.rows.map(row => ({
    ...row,
    ...resolveLink(row.website_url, `${row.name} ${row.city || ''} ${row.province || ''}`),
  }));

  const mappedOpps = opportunities.rows.map(row => ({
    ...row,
    ...resolveLink(row.apply_url, `${row.title} ${row.organization} ${row.city || ''} ${row.province || ''}`),
  }));

  res.json({
    location: { lat, lng, province },
    institutions: mappedInstitutions,
    high_schools: mappedSchools,
    apprenticeships_and_learnerships: mappedOpps.filter(o => o.opportunity_type !== 'Job Opening'),
    job_openings: mappedOpps.filter(o => o.opportunity_type === 'Job Opening')
  });
});

module.exports = router;
