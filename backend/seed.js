const db = require('./db');

const institutions = [
  // Gauteng
  { name: 'Vaal University of Technology (VUT)', type: 'University of Technology', city: 'Vanderbijlpark', province: 'Gauteng', lat: -26.7117, lng: 27.8379, nsfas: true, prog: ['Diploma in Information Technology', 'APS 26', 42000, 3, 1] },
  { name: 'University of Johannesburg (UJ)', type: 'University', city: 'Johannesburg', province: 'Gauteng', lat: -26.1825, lng: 28.0189, nsfas: true, prog: ['BSc in Computer Science', 'APS 32', 56000, 3, 1] },
  { name: 'University of Pretoria (UP)', type: 'University', city: 'Pretoria', province: 'Gauteng', lat: -25.7545, lng: 28.2314, nsfas: true, prog: ['BEng Mechanical Engineering', 'APS 35', 64000, 4, 2] },
  { name: 'Tshwane University of Technology (TUT)', type: 'University of Technology', city: 'Pretoria', province: 'Gauteng', lat: -25.7313, lng: 28.1619, nsfas: true, prog: ['National Diploma in Electrical Engineering', 'APS 24', 39000, 3, 2] },
  { name: 'Sedibeng TVET College', type: 'TVET College', city: 'Vereeniging', province: 'Gauteng', lat: -26.6736, lng: 27.9319, nsfas: true, prog: ['NC(V) Electrical Infrastructure Construction', 'Grade 9 Pass', 0, 3, 2] },
  { name: 'UNISA (Distance Learning Nationwide)', type: 'Distance University', city: 'Pretoria (National)', province: 'Gauteng', lat: -25.7676, lng: 28.1997, nsfas: true, prog: ['BSc Computing (Online / Distance)', 'APS 21', 28000, 3, 1] },
  // Western Cape
  { name: 'University of Cape Town (UCT)', type: 'University', city: 'Cape Town', province: 'Western Cape', lat: -33.9577, lng: 18.4612, nsfas: true, prog: ['BCom Financial Accounting', 'APS 38', 68000, 3, 4] },
  { name: 'Cape Peninsula University of Technology (CPUT)', type: 'University of Technology', city: 'Bellville', province: 'Western Cape', lat: -33.9321, lng: 18.6401, nsfas: true, prog: ['Diploma in ICT: Applications Development', 'APS 26', 41000, 3, 1] },
  { name: 'False Bay TVET College', type: 'TVET College', city: 'Cape Town', province: 'Western Cape', lat: -34.1032, lng: 18.4715, nsfas: true, prog: ['NC(V) Information Technology & Computer Science', 'Grade 9 Pass', 0, 3, 1] },
  // KwaZulu-Natal
  { name: 'University of KwaZulu-Natal (UKZN)', type: 'University', city: 'Durban', province: 'KwaZulu-Natal', lat: -29.8673, lng: 30.9807, nsfas: true, prog: ['MBChB Medicine & Surgery', 'APS 36', 72000, 6, 3] },
  { name: 'Durban University of Technology (DUT)', type: 'University of Technology', city: 'Durban', province: 'KwaZulu-Natal', lat: -29.8526, lng: 31.0076, nsfas: true, prog: ['Diploma in Civil Engineering', 'APS 26', 43000, 3, 2] },
  { name: 'Thekwini TVET College', type: 'TVET College', city: 'Durban', province: 'KwaZulu-Natal', lat: -29.8587, lng: 31.0218, nsfas: true, prog: ['N1-N6 Business Management', 'Grade 12 / NCV', 0, 2, 4] },
  // Eastern Cape
  { name: 'Nelson Mandela University (NMU)', type: 'University', city: 'Gqeberha', province: 'Eastern Cape', lat: -34.0084, lng: 25.6695, nsfas: true, prog: ['BCom Accounting Sciences', 'APS 32', 49000, 3, 4] },
  { name: 'University of Fort Hare (UFH)', type: 'University', city: 'Alice', province: 'Eastern Cape', lat: -32.7875, lng: 26.8492, nsfas: true, prog: ['BSc Agriculture', 'APS 28', 44000, 4, 3] },
  { name: 'Buffalo City TVET College', type: 'TVET College', city: 'East London', province: 'Eastern Cape', lat: -33.0153, lng: 27.9116, nsfas: true, prog: ['NC(V) Office Administration', 'Grade 9 Pass', 0, 3, 4] },
  // Free State
  { name: 'University of the Free State (UFS)', type: 'University', city: 'Bloemfontein', province: 'Free State', lat: -29.1076, lng: 26.1925, nsfas: true, prog: ['BSc Nursing', 'APS 30', 51000, 4, 3] },
  { name: 'Central University of Technology (CUT)', type: 'University of Technology', city: 'Bloemfontein', province: 'Free State', lat: -29.1213, lng: 26.2156, nsfas: true, prog: ['Diploma in Computer Networking', 'APS 27', 40000, 3, 1] },
  { name: 'Motheo TVET College', type: 'TVET College', city: 'Bloemfontein', province: 'Free State', lat: -29.1189, lng: 26.2241, nsfas: true, prog: ['N1-N6 Engineering Studies', 'Grade 12', 0, 2, 2] },
  // Limpopo
  { name: 'University of Limpopo (UL)', type: 'University', city: 'Polokwane (Mankweng)', province: 'Limpopo', lat: -23.8888, lng: 29.7386, nsfas: true, prog: ['BSc Pharmacy', 'APS 32', 54000, 4, 3] },
  { name: 'University of Venda (UNIVEN)', type: 'University', city: 'Thohoyandou', province: 'Limpopo', lat: -22.9761, lng: 30.4465, nsfas: true, prog: ['BSc Environmental Sciences', 'APS 28', 42000, 3, 3] },
  { name: 'Capricorn TVET College', type: 'TVET College', city: 'Polokwane', province: 'Limpopo', lat: -23.9045, lng: 29.4689, nsfas: true, prog: ['NC(V) Finance, Economics & Accounting', 'Grade 9 Pass', 0, 3, 4] },
  // Mpumalanga
  { name: 'University of Mpumalanga (UMP)', type: 'University', city: 'Mbombela', province: 'Mpumalanga', lat: -25.4366, lng: 30.9818, nsfas: true, prog: ['Diploma in ICT in Applications Development', 'APS 26', 39500, 3, 1] },
  { name: 'Ehlanzeni TVET College', type: 'TVET College', city: 'Mbombela', province: 'Mpumalanga', lat: -25.4753, lng: 30.9694, nsfas: true, prog: ['NC(V) Hospitality & Tourism', 'Grade 9 Pass', 0, 3, 4] },
  // North West
  { name: 'North-West University (NWU)', type: 'University', city: 'Potchefstroom', province: 'North West', lat: -26.6876, lng: 27.0936, nsfas: true, prog: ['BSc Information Technology', 'APS 28', 52000, 3, 1] },
  { name: 'Orbit TVET College', type: 'TVET College', city: 'Rustenburg', province: 'North West', lat: -25.6676, lng: 27.2421, nsfas: true, prog: ['N1-N6 Mechanical & Mining Engineering', 'Grade 12', 0, 2, 2] },
  // Northern Cape
  { name: 'Sol Plaatje University (SPU)', type: 'University', city: 'Kimberley', province: 'Northern Cape', lat: -28.7463, lng: 24.7668, nsfas: true, prog: ['Diploma in ICT in Applications Development', 'APS 25', 41000, 3, 1] },
  { name: 'Northern Cape Urban TVET College', type: 'TVET College', city: 'Kimberley', province: 'Northern Cape', lat: -28.7323, lng: 24.7623, nsfas: true, prog: ['NC(V) Engineering & Related Design', 'Grade 9 Pass', 0, 3, 2] }
];

async function run() {
  await db.query('TRUNCATE programs, institutions RESTART IDENTITY CASCADE');
  for (const item of institutions) {
    const instRes = await db.query(
      `INSERT INTO institutions (name, institution_type, city, province, latitude, longitude, nsfas_accredited)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [item.name, item.type, item.city, item.province, item.lat, item.lng, item.nsfas]
    );
    const [qual, minGrade, fee, years, careerId] = item.prog;
    await db.query(
      `INSERT INTO programs (institution_id, career_id, qualification_name, min_grade, annual_fee_zar, duration_years)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [instRes.rows[0].id, careerId, qual, minGrade, fee, years]
    );
  }
  console.log(`Seeded ${institutions.length} South African institutions across all 9 provinces.`);
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
