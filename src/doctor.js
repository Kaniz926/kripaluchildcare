import photo from './assets/doctor.jpg'
import cut from './assets/doctor-coat.webp'

// Change everything about the doctor here. Nothing else needs editing.
export const doctor = {
  name: 'Dr. Chittaranjan Rath',
  role: ['Senior Consultant', 'Paediatrics and Neonatology'],
  city: 'Bhubaneswar',
  proof: [
    ['Extensive clinical experience since 2008', 'treating children and newborns'],
    ['Gold medallist', 'Paediatrics, SCB Medical College'],
    ['Neonatology fellow', 'Indian Academy of Paediatrics'],
  ],
  photo, // blazer photo, in the Meet Dr. Rath section
  cut, // white coat photo without its background, on the first screen
  degrees: 'MBBS, MD (Pediatrics), Fellow (IAP) Neonatology',
  about: 'After completing his MD in Paediatrics at SCB Medical College, Cuttack, in 2008, Dr. Rath worked in paediatric cardiac centres in Delhi and Bengaluru. He moved to Bhubaneswar in 2010 and has since worked in all the corporate hospitals of Bhubaneswar, besides starting his own private clinic, Kripalu Child Care, in Sahid Nagar.',
  facts: [
    ['MBBS', 'SCB Medical College, Cuttack, 2003'],
    ['MD Paediatrics', 'SCB Medical College, Cuttack, 2008'],
    ['Fellowship, Neonatology', 'Indian Academy of Paediatrics, 2015'],
    ['APGPN, Nutrition', 'Boston University, USA, 2015'],
    ['Award', 'Gold medallist'],
    ['Registration', 'No. 15160 (O), Odisha'],
    ['Member of', 'IAP, National Neonatology Forum, IMA'],
  ],
  // [from, to, role, place]
  career: [
    [2008, 2009, 'Registrar, Paediatric Cardiology', 'Max Smart Hospital, Saket, New Delhi'],
    [2009, 2010, 'Resident, Cardiac Intensive Care', 'Narayana Hrudayalaya, Bengaluru'],
    [2010, 2013, 'Senior Registrar, Paediatrics', 'Apollo Hospital, Bhubaneswar'],
    [2013, 2018, 'Consultant, Paediatrics', 'Sparsh Hospital, Bhubaneswar'],
    [2018, 2021, 'Senior Consultant', 'Utkal Hospital, Bhubaneswar'],
    [2021, 2025, 'Senior Consultant', 'AMRI and Manipal Hospital, Bhubaneswar'],
    [2026, 2026, 'Senior Consultant', 'Max Kalinga Hospital, Bhubaneswar'],
  ],
  phone: '+91 80930 63482',
  whatsapp: '918093063482', // country code + number, digits only. Empty hides WhatsApp.
  clinic: 'Kripalu Child Care',
  address: 'Plot No. 557, Sahid Nagar, Bhubaneswar 751007',
  landmark: 'Near Bhawani Mall, Inox',
  map: 'https://www.google.com/maps/search/?api=1&query=Kripalu+Child+Care+Plot+557+Sahid+Nagar+Bhubaneswar+751007',
  hours: '', // e.g. 'Monday to Saturday, 10 am to 1 pm'. While empty, visitors are asked to call.
  openDays: [0, 1, 2, 3, 4, 5, 6], // days offered in the form, 0 is Sunday. Remove the closed day once known.
}

export const chapters = [
  {
    id: 'newborn', shape: 1, side: 'left', title: 'The first weeks',
    text: 'Newborn babies feed, sleep and breathe in ways that worry new parents. Some of it is normal, and some of it needs a neonatologist the same day.',
    list: ['Newborn check-ups', 'Babies born early or small', 'Jaundice', 'Feeding and weight gain', 'Lactation counselling', 'Neonatal skin care'],
    come: 'A baby under 3 months with a temperature of 38°C (100.4°F) or more should be seen the same day.',
  },
  {
    id: 'heart', shape: 2, side: 'right', title: 'Children’s hearts',
    text: 'Most murmurs in children are harmless. Dr. Rath has worked in paediatric cardiology and cardiac intensive care, and can check whether your child’s needs a closer look.',
    list: ['Heart murmurs', 'Heart conditions from birth', 'Tiring or sweating during feeds', 'Follow-up after heart surgery'],
    come: 'Come in if your baby sweats or gets breathless while feeding.',
  },
  {
    id: 'lungs', shape: 3, side: 'left', title: 'Fever, cough and allergies',
    text: 'Small children catch many infections, and most pass on their own. The visit is to find the few that will not, and to address the causes of recurrent cold and cough.',
    list: ['Fever and infections', 'Recurrent cough and wheezing', 'Loose motions and vomiting', 'Allergic skin conditions', 'Allergic rhinitis', 'Childhood asthma'],
    come: 'Come in if a fever lasts more than three days, or sooner if your child is having danger signs.',
  },
  {
    id: 'growth', shape: 4, side: 'right', title: 'Growing and eating',
    text: 'One weight tells you little. A line of them, plotted over months, shows whether a child is growing as they should and what to change on the plate.',
    list: ['Height and weight tracking', 'Starting solid food', 'Fussy eating', 'Underweight and overweight'],
    come: 'Come in if your child loses weight or stops gaining it.',
  },
]

export const faqs = [
  ['How do I book?', 'Fill in the form below and send it on WhatsApp, or call +91 80930 63482.'],
  ['Where is the clinic?', 'Plot No. 557, Sahid Nagar, Bhubaneswar, near Bhawani Mall and Inox.'],
  ['What should I bring?', 'The vaccination card, the birth or discharge summary for a baby, earlier prescriptions and reports, and every medicine your child takes now.'],
  ['Can both parents come in?', 'Yes. It helps when the person who feeds and looks after the child most of the day is there too.'],
  ['Should I stop a medicine before the visit?', 'No. Keep giving prescribed medicines as usual and bring them with you, unless a doctor tells you to stop.'],
]
