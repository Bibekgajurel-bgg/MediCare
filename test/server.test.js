process.env.MEDICARE_ADMIN_EMAIL = "test-admin@medicare.invalid";
process.env.MEDICARE_ADMIN_PASSWORD = "test-password-long-enough";

const test = require("node:test");
const assert = require("node:assert/strict");
const { validateDoctor, validateHospital } = require("../server.js");

const validHospital = {
  name: "Example Hospital",
  location: "Example, Bhojpur",
  coordinates: [27.5, 87.1],
  district: "bhojpur",
  province: "Koshi Province",
  type: "Government hospital",
  specialties: ["Emergency"],
  description: "",
  phone: "",
  emergency: false,
  source: "Official source",
  sourceLabel: "Official source",
  sourceUrl: "https://example.com/hospital"
};

test("validates hospital district against its selected province", () => {
  const record = validateHospital(validHospital);
  assert.equal(record.district, "bhojpur");
  assert.equal(record.province, "Koshi Province");
});

test("rejects a district that belongs to a different province", () => {
  assert.throws(
    () => validateHospital({ ...validHospital, district: "jhapa", province: "Bagmati Province" }),
    error => error.status === 400 && /district/.test(error.message)
  );
});

test("rejects invalid coordinates and non-HTTP source URLs", () => {
  assert.throws(
    () => validateHospital({ ...validHospital, coordinates: [91, 87.1] }),
    error => error.status === 400 && /coordinates/.test(error.message)
  );
  assert.throws(
    () => validateHospital({ ...validHospital, sourceUrl: "javascript:alert(1)" }),
    error => error.status === 400 && /HTTP or HTTPS/.test(error.message)
  );
});

test("validates doctor records before storing them", () => {
  const doctor = validateDoctor({
    name: "Example Doctor",
    specialty: "General Medicine",
    designation: "Consultant",
    hospital: "Example Hospital",
    source: "Official source",
    sourceUrl: "https://example.com/doctor"
  });
  assert.equal(doctor.name, "Example Doctor");
  assert.equal(doctor.hospital, "Example Hospital");
});
