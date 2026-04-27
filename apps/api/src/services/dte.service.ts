
export interface DteTeacher {
  dteId: string;
  name: string;
  email: string;
  phone: string;
  district: string;
  school: string;
  joiningDate: Date;
  serviceYears: number;
}

const MOCK_TEACHERS: DteTeacher[] = [
  {
    dteId: 'DTE001',
    name: 'Priya Sharma',
    email: 'srushclg@gmail.com',
    phone: '9876543210',
    district: 'Pune',
    school: 'Govt. High School, Hadapsar',
    joiningDate: new Date('2000-06-01'),
    serviceYears: 24,
  },
  {
    dteId: 'DTE002',
    name: 'Rajesh Patil',
    email: 'srushclg@gmail.com',
    phone: '9876543211',
    district: 'Nashik',
    school: 'Govt. Jr. College, Nashik Road',
    joiningDate: new Date('2012-07-15'),
    serviceYears: 12,
  },
  {
    dteId: 'DTE003',
    name: 'Sunita Deshmukh',
    email: 'srushclg@gmail.com',
    phone: '9876543212',
    district: 'Mumbai',
    school: 'Govt. High School, Dharavi',
    joiningDate: new Date('2000-03-10'),
    serviceYears: 24,
  },
];

export async function fetchTeacherFromDte(dteId: string): Promise<DteTeacher | null> {
  if (process.env.USE_DTE_MOCK === 'true') {
    await new Promise(r => setTimeout(r, 200)); 
    return MOCK_TEACHERS.find(t => t.dteId === dteId) ?? null;
  }

  // const res = await fetch(`${process.env.DTE_API_URL}/teacher/${dteId}`, {
  //   headers: { 'X-API-Key': process.env.DTE_API_KEY! },
  // });
  // if (!res.ok) return null;
  // return res.json() as Promise<DteTeacher>;

  throw new Error('DTE_MOCK is disabled but real API not configured');
}

export function deriveTrainingType(serviceYears: number): '12' | '24' | null {
  if (serviceYears >= 24) return '24';
  if (serviceYears >= 12) return '12';
  return null; 
}
