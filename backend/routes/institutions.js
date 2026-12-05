const express = require('express');
const db = require('../db');
const router = express.Router();

router.get('/', async (req, res) => {
  const { careerId, province, type, search, lat, lng, sort = 'closest' } = req.query;
  const userLat = parseFloat(lat) || -28.4793;
  const userLng = parseFloat(lng) || 24.6727;

  const orderClause = sort === 'cheapest'
    ? 'p.annual_fee_zar ASC'
    : (lat && lng ? 'distance_km ASC' : 'i.province ASC, i.name ASC');

  const sql = `
    SELECT
      i.id, i.name, i.institution_type, i.city, i.province, i.latitude, i.longitude, i.nsfas_accredited,
      p.qualification_name, p.min_grade, p.annual_fee_zar, p.duration_years,
      ROUND((
        6371 * acos(
          LEAST(1.0, GREATEST(-1.0,
            cos(radians($1)) * cos(radians(i.latitude)) *
            cos(radians(i.longitude) - radians($2)) +
            sin(radians($1)) * sin(radians(i.latitude))
          ))
        )
      )::numeric, 1) AS distance_km
    FROM programs p
    JOIN institutions i ON p.institution_id = i.id
    WHERE ($3::int IS NULL OR p.career_id = $3::int)
      AND ($4::text IS NULL OR LOWER(i.province) = LOWER($4))
      AND ($5::text IS NULL OR LOWER(i.institution_type) LIKE LOWER('%' || $5 || '%'))
      AND ($6::text IS NULL OR LOWER(i.name || ' ' || i.city || ' ' || p.qualification_name) LIKE LOWER('%' || $6 || '%'))
    ORDER BY ${orderClause}
    LIMIT 100;
  `;

  const result = await db.query(sql, [
    userLat,
    userLng,
    careerId ? Number(careerId) : null,
    province || null,
    type || null,
    search || null
  ]);
  res.json(result.rows);
});

module.exports = router;
