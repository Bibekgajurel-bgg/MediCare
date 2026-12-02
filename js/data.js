const MEDICARE_DATA = {
  provinces: [
    { name: "Koshi Province", districts: ["Bhojpur", "Dhankuta", "Ilam", "Jhapa", "Khotang", "Morang", "Okhaldhunga", "Panchthar", "Sankhuwasabha", "Solukhumbu", "Sunsari", "Taplejung", "Terhathum", "Udayapur"] },
    { name: "Madhesh Province", districts: ["Bara", "Dhanusha", "Mahottari", "Parsa", "Rautahat", "Saptari", "Sarlahi", "Siraha"] },
    { name: "Bagmati Province", districts: ["Bhaktapur", "Chitwan", "Dhading", "Dolakha", "Kathmandu", "Kavrepalanchok", "Lalitpur", "Makwanpur", "Nuwakot", "Ramechhap", "Rasuwa", "Sindhuli", "Sindhupalchok"] },
    { name: "Gandaki Province", districts: ["Baglung", "Gorkha", "Kaski", "Lamjung", "Manang", "Mustang", "Myagdi", "Nawalpur", "Parbat", "Syangja", "Tanahun"] },
    { name: "Lumbini Province", districts: ["Arghakhanchi", "Banke", "Bardiya", "Dang", "Gulmi", "Kapilvastu", "Palpa", "Parasi", "Pyuthan", "Rolpa", "Rukum East", "Rupandehi"] },
    { name: "Karnali Province", districts: ["Dailekh", "Dolpa", "Humla", "Jajarkot", "Jumla", "Kalikot", "Mugu", "Rukum West", "Salyan", "Surkhet"] },
    { name: "Sudurpashchim Province", districts: ["Achham", "Baitadi", "Bajhang", "Bajura", "Dadeldhura", "Darchula", "Doti", "Kailali", "Kanchanpur"] }
  ],
  categories: [
    { key: "cardiology", name: "Cardiology", icon: "HE", symptoms: "Chest pain, BP, heart rhythm", department: "Cardiology" },
    { key: "neurology", name: "Neurology", icon: "BR", symptoms: "Stroke, migraine, seizures", department: "Neurology" },
    { key: "ophthalmology", name: "Ophthalmology", icon: "EY", symptoms: "Eye pain, vision issues", department: "Ophthalmology" },
    { key: "orthopedics", name: "Orthopedics", icon: "BO", symptoms: "Bones, joints, fracture", department: "Orthopedics" },
    { key: "pulmonology", name: "Pulmonology", icon: "LU", symptoms: "Breathing, asthma, lungs", department: "Pulmonology" },
    { key: "ent", name: "ENT", icon: "EA", symptoms: "Ear, nose, throat", department: "ENT" },
    { key: "pediatrics", name: "Pediatrics", icon: "CH", symptoms: "Child and newborn care", department: "Pediatrics" },
    { key: "general-medicine", name: "General Medicine", icon: "GM", symptoms: "Fever, diabetes, general care", department: "General Medicine" },
    { key: "hepatology", name: "Hepatology", icon: "LV", symptoms: "Liver and digestive health", department: "Hepatology" }
  ],
  hospitals: [
    {
      id: 1,
      name: "Bir Hospital",
      location: "Mahaboudha, Kathmandu, Bagmati Province",
      coordinates: [27.7051958, 85.3130419],
      district: "kathmandu",
      type: "Government",
      specialties: ["Internal Medicine", "Dermatology", "Pulmonology", "Cardiology", "Hepatology"],
      description: "Government central hospital with multiple specialty departments and 24-hour emergency services.",
      phone: "01-5321988",
      emergency: true,
      source: "Official hospital page",
      sourceUrl: "https://www.birhospital.gov.np/en"
    },
    {
      id: 2,
      name: "Patan Hospital",
      location: "Lagankhel, Lalitpur, Bagmati Province",
      coordinates: [27.6685212, 85.3203388],
      district: "lalitpur",
      type: "Teaching hospital",
      specialties: ["General Medicine", "ENT", "Pediatrics", "Orthopedics"],
      description: "Teaching hospital of Patan Academy of Health Sciences, serving patients from across Nepal.",
      source: "Official hospital and faculty pages",
      sourceUrl: "https://web.pahs.edu.np/patan-hospital/"
    },
    {
      id: 3,
      name: "Provincial Hospital Bhadrapur",
      location: "Bhadrapur-8, Jhapa, Koshi Province",
      coordinates: [26.5574282, 88.088181],
      district: "jhapa",
      type: "Provincial government hospital",
      specialties: ["Emergency", "OPD", "IPD", "Pharmacy", "Laboratory", "Dialysis", "Physiotherapy"],
      description: "Province-level public health facility with the services listed on its official introduction page.",
      source: "Official hospital introduction",
      sourceUrl: "https://provincehospital.koshi.gov.np/pages/Introduction-6"
    },
    {
      id: 4,
      name: "Lumbini Provincial Hospital",
      location: "Butwal, Rupandehi, Lumbini Province",
      coordinates: [27.6968311, 83.4642759],
      district: "rupandehi",
      type: "Provincial government hospital",
      specialties: [],
      description: "Provincial hospital in Butwal. Contact the hospital directly to confirm current services.",
      source: "Official hospital site",
      sourceUrl: "https://lphospital.lumbini.gov.np/en"
    },
    {
      id: 5,
      name: "Province Hospital, Karnali",
      location: "Birendranagar, Surkhet, Karnali Province",
      coordinates: [28.5952884, 81.6083031],
      district: "surkhet",
      type: "Provincial government hospital",
      specialties: ["General Medicine", "Orthopedics", "Pediatrics"],
      description: "Karnali Province hospital. Its official site lists 24-hour emergency service.",
      phone: "083-522200",
      emergency: true,
      source: "Official hospital staff and service pages",
      sourceUrl: "https://provincehospital.karnali.gov.np/en/staffs"
    },
    {
      id: 6,
      name: "Western Regional Hospital (Pokhara Academy of Health Sciences)",
      location: "Pokhara, Kaski, Gandaki Province",
      coordinates: [28.2127096, 83.9983555],
      district: "kaski",
      type: "Teaching hospital",
      specialties: ["Outpatient Services", "Laboratory"],
      description: "Western Regional Hospital associated with Pokhara Academy of Health Sciences. Its official site lists outpatient services and laboratory reporting.",
      phone: "061-570066",
      source: "Official PoAHS hospital page",
      sourceUrl: "https://poahs.edu.np/contact-us/"
    },
    {
      id: 7,
      name: "Narayani Hospital",
      location: "Birgunj, Parsa, Madhesh Province",
      coordinates: [27.0048256, 84.8708954],
      district: "parsa",
      type: "Government hospital",
      specialties: ["Emergency", "General Medicine", "Surgery", "Maternity Services"],
      description: "Government hospital in Birgunj. Its official website lists 24-hour emergency, general medicine, operation, and maternity services.",
      emergency: true,
      source: "Official hospital site",
      sourceUrl: "https://narayanihospital.gov.np/"
    },
    {
      id: 8,
      name: "Tribhuvan University Teaching Hospital",
      location: "Kathmandu, Kathmandu, Bagmati Province",
      coordinates: [27.7361084, 85.3301725],
      district: "kathmandu",
      type: "Teaching hospital",
      specialties: [],
      description: "Teaching hospital listed in the Dr Health Nepal directory. Contact the hospital to confirm current services.",
      phone: "+977-1-4512505",
      emergency: true,
      source: "Dr Health Nepal public hospital directory",
      sourceLabel: "Directory profile",
      sourceUrl: "https://www.drhealthnepal.com/hospital/tu-teaching-hospital"
    },
    {
      id: 9,
      name: "Nepal Mediciti Hospital",
      location: "Lalitpur, Lalitpur, Bagmati Province",
      coordinates: [27.6624484, 85.3026543],
      district: "lalitpur",
      type: "Private hospital",
      specialties: [],
      description: "Private hospital listed in the Dr Health Nepal directory. Contact the hospital to confirm current services.",
      phone: "+977-01-421 7766",
      emergency: true,
      source: "Dr Health Nepal public hospital directory",
      sourceLabel: "Directory profile",
      sourceUrl: "https://www.drhealthnepal.com/hospital/nepal-mediciti-hospital"
    },
    {
      id: 10,
      name: "Dhulikhel Hospital",
      location: "Dhulikhel, Kavrepalanchowk, Bagmati Province",
      coordinates: [27.6167885, 85.5477638],
      district: "kavrepalanchok",
      type: "Community hospital",
      specialties: [],
      description: "Community hospital listed in the Dr Health Nepal directory. Contact the hospital to confirm current services.",
      phone: "+977-011-490497",
      emergency: true,
      source: "Dr Health Nepal public hospital directory",
      sourceLabel: "Directory profile",
      sourceUrl: "https://www.drhealthnepal.com/hospital/dhulikhel-hospital"
    },
    {
      id: 11,
      name: "Manipal Teaching Hospital",
      location: "Pokhara, Kaski, Gandaki Province",
      coordinates: [28.2367583, 83.9960459],
      district: "kaski",
      type: "Teaching hospital",
      specialties: [],
      description: "Teaching hospital listed in the Dr Health Nepal directory. Contact the hospital to confirm current services.",
      phone: "+977-61-443387",
      emergency: true,
      source: "Dr Health Nepal public hospital directory",
      sourceLabel: "Directory profile",
      sourceUrl: "https://www.drhealthnepal.com/hospital/manipal-teaching-hospital"
    },
    {
      id: 12,
      name: "City Hospital Biratnagar",
      location: "Biratnagar, Morang, Koshi Province",
      coordinates: [26.4593237, 87.2827613],
      district: "morang",
      type: "Private hospital",
      specialties: [],
      description: "Private hospital listed in the Dr Health Nepal directory. Contact the hospital to confirm current services.",
      phone: "021-527861",
      source: "Dr Health Nepal public hospital directory",
      sourceLabel: "Directory profile",
      sourceUrl: "https://www.drhealthnepal.com/hospital/city-hospital-biratnagar"
    },
    {
      id: 13,
      name: "BP Koirala Memorial Cancer Hospital",
      location: "Bharatpur, Chitwan, Bagmati Province",
      coordinates: [27.664926, 84.4176559],
      district: "chitwan",
      type: "Specialized hospital",
      specialties: [],
      description: "Specialized hospital listed in the Dr Health Nepal directory. Contact the hospital to confirm current services.",
      emergency: true,
      source: "Dr Health Nepal public hospital directory",
      sourceLabel: "Directory profile",
      sourceUrl: "https://www.drhealthnepal.com/hospital/bp-koirala-cancer-hospital"
    },
    {
      id: 14,
      name: "Achham District Hospital",
      location: "Mangalsen, Achham, Sudurpashchim Province",
      coordinates: [29.1350433, 81.2576054],
      district: "achham",
      type: "Government hospital",
      specialties: [],
      description: "District hospital listed in the Dr Health Nepal directory. Contact the hospital to confirm current services.",
      phone: "097-620339",
      emergency: true,
      source: "Dr Health Nepal public hospital directory",
      sourceLabel: "Directory profile",
      sourceUrl: "https://www.drhealthnepal.com/hospital/achham-district-hospital"
    },
    {
      id: 15,
      name: "Bheri Hospital",
      location: "Nepalgunj, Banke, Lumbini Province",
      coordinates: [28.0529036, 81.6200829],
      district: "banke",
      type: "Government hospital",
      specialties: [],
      description: "Government hospital listed in the Dr Health Nepal directory. Contact the hospital to confirm current services.",
      phone: "081-520200",
      source: "Dr Health Nepal public hospital directory",
      sourceLabel: "Directory profile",
      sourceUrl: "https://www.drhealthnepal.com/hospital/bheri-hospital"
    }
  ],
  doctors: [
    {
      id: 1,
      name: "Prof. Dr. Dilip Sharma",
      specialty: "Hepatology",
      designation: "Doctor, Department of Hepatology",
      hospital: "Bir Hospital",
      source: "Official doctor profile",
      sourceUrl: "https://www.birhospital.gov.np/en/doctor/39"
    },
    {
      id: 2,
      name: "Samita Acharya",
      specialty: "General Medicine",
      designation: "Professor, General Practice & Emergency Medicine",
      hospital: "Patan Hospital",
      source: "Official PAHS faculty directory",
      sourceUrl: "https://web.pahs.edu.np/community/faculty-at-pahs/"
    },
    {
      id: 3,
      name: "Ajit Nepal",
      specialty: "ENT",
      designation: "Professor, ENT Department",
      hospital: "Patan Hospital",
      source: "Official PAHS faculty directory",
      sourceUrl: "https://web.pahs.edu.np/community/faculty-at-pahs/"
    },
    {
      id: 4,
      name: "Shrijana Shrestha",
      specialty: "Pediatrics",
      designation: "Professor, Pediatrics Department",
      hospital: "Patan Hospital",
      source: "Official PAHS faculty directory",
      sourceUrl: "https://web.pahs.edu.np/community/faculty-at-pahs/"
    },
    {
      id: 5,
      name: "डा. सुवाश शर्मा",
      specialty: "Pediatrics",
      designation: "Consultant Pediatrician",
      hospital: "Province Hospital, Karnali",
      source: "Official hospital staff directory",
      sourceUrl: "https://provincehospital.karnali.gov.np/en/staffs"
    },
    {
      id: 6,
      name: "डा. विकाश के.सी.",
      specialty: "Orthopedics",
      designation: "Senior Consultant Orthopedic Surgeon",
      hospital: "Province Hospital, Karnali",
      source: "Official hospital staff directory",
      sourceUrl: "https://provincehospital.karnali.gov.np/en/staffs"
    },
    {
      id: 7,
      name: "Samir Paudel",
      specialty: "Cardiology",
      designation: "Chief Consultant Cardiologist",
      hospital: "Bir Hospital",
      source: "Official Bir Hospital doctor profile",
      sourceUrl: "https://www.birhospital.gov.np/en/doctor/18"
    },
    {
      id: 8,
      name: "Prabha Chapagain Koirala",
      specialty: "Cardiology",
      designation: "Chief Consultant Physician & Cardiologist",
      hospital: "Bir Hospital",
      source: "Official Bir Hospital doctor profile",
      sourceUrl: "https://www.birhospital.gov.np/en/doctor/292"
    },
    {
      id: 9,
      name: "Kunjang Sherpa",
      specialty: "Cardiology",
      designation: "Consultant Cardiologist",
      hospital: "Bir Hospital",
      source: "Official Bir Hospital doctor profile",
      sourceUrl: "https://www.birhospital.gov.np/en/doctor/294"
    },
    {
      id: 10,
      name: "Deepak Kumar Mishra",
      specialty: "Cardiology",
      designation: "Consultant Cardiologist",
      hospital: "Bir Hospital",
      source: "Official Bir Hospital doctor profile",
      sourceUrl: "https://www.birhospital.gov.np/en/doctor/267"
    },
    {
      id: 11,
      name: "Binayak Gautam",
      specialty: "Cardiology",
      designation: "Senior Consultant Cardiologist",
      hospital: "Bir Hospital",
      source: "Official Bir Hospital doctor profile",
      sourceUrl: "https://www.birhospital.gov.np/en/doctor/19"
    }
  ],
  testimonials: [
    { name: "MediCare", role: "Directory note", quote: "Directory entries link to official hospital or faculty sources. Contact facilities directly to confirm current services and schedules." }
  ]
};

if (typeof window !== "undefined") window.MEDICARE_DATA = MEDICARE_DATA;
if (typeof module !== "undefined" && module.exports) module.exports = MEDICARE_DATA;
