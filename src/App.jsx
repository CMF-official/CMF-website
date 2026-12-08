import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection
} from 'firebase/firestore';
import {
  BookOpen,
  GraduationCap,
  Award,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  Users,
  Shield,
  FileText,
  Bell,
  BarChart2,
  LogOut,
  LogIn,
  UserPlus,
  Globe,
  Menu,
  X,
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Download,
  Upload,
  Search,
  ChevronRight,
  ChevronLeft,
  Flag,
  Check,
  Calendar,
  Layers,
  Send,
  Settings,
  Lock,
  Printer,
  RefreshCw,
  HelpCircle,
  ExternalLink,
  Sliders,
  ListChecks,
  FileSpreadsheet
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';

// ============================================================================
// FIREBASE INITIALIZATION (Strict adherence to global config & rules)
// ============================================================================
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'YOUR_FIREBASE_API_KEY',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'YOUR_PROJECT.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'YOUR_FIREBASE_PROJECT_ID',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'YOUR_PROJECT.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || 'YOUR_MESSAGING_SENDER_ID',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || 'YOUR_FIREBASE_APP_ID'
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = import.meta.env.VITE_FIREBASE_APP_NAMESPACE || 'cmf-edu-platform-2026';

// Helper for strict Firestore collection paths
const getPublicCol = (colName) => collection(db, 'artifacts', appId, 'public', 'data', colName);
const getPublicDoc = (colName, docId) => doc(db, 'artifacts', appId, 'public', 'data', colName, docId);

// ============================================================================
// BILINGUAL DICTIONARY & CONSTANTS (Bangla Default, English Switchable)
// ============================================================================
const SUBJECTS = [
  { id: 'bangla', bn: 'বাংলা', en: 'Bangla', code: 'BAN-101', dayBn: 'শনিবার', dayEn: 'Saturday', color: '#0A2342' },
  { id: 'english', bn: 'ইংরেজি', en: 'English', code: 'ENG-102', dayBn: 'বুধবার', dayEn: 'Wednesday', color: '#008080' },
  { id: 'math', bn: 'উচ্চতর গণিত', en: 'Higher Mathematics', code: 'MAT-103', dayBn: 'শনিবার (বিশেষ)', dayEn: 'Saturday (Special)', color: '#0F2C59' },
  { id: 'physics', bn: 'পদার্থবিজ্ঞান', en: 'Physics', code: 'PHY-104', dayBn: 'রবিবার', dayEn: 'Sunday', color: '#0D9488' },
  { id: 'chemistry', bn: 'রসায়ন', en: 'Chemistry', code: 'CHE-105', dayBn: 'সোমবার', dayEn: 'Monday', color: '#1E3A8A' },
  { id: 'biology', bn: 'জীববিজ্ঞান', en: 'Biology', code: 'BIO-106', dayBn: 'মঙ্গলবার', dayEn: 'Tuesday', color: '#047857' },
  { id: 'ict', bn: 'তথ্য ও যোগাযোগ প্রযুক্তি', en: 'ICT', code: 'ICT-107', dayBn: 'বৃহস্পতিবার', dayEn: 'Thursday', color: '#B45309' }
];

const ADMISSION_TRACKS = [
  { id: 'general', bn: 'সাধারণ এইচএসসি / একাডেমিক', en: 'General HSC / Academic' },
  { id: 'du_science', bn: 'ঢাবি বিজ্ঞান ইউনিট (DU Science)', en: 'DU Science Unit' },
  { id: 'buet', bn: 'বুয়েট ইঞ্জিনিয়ারিং (BUET)', en: 'BUET Engineering' },
  { id: 'medical', bn: 'মেডিকেল ভর্তি পরীক্ষা (Medical)', en: 'Medical Admission' },
  { id: 'gst', bn: 'জিএসটি গুচ্ছ (GST)', en: 'GST Cluster' }
];

const TRANSLATIONS = {
  bn: {
    brandName: 'CMF – ক্যালকুলাস অ্যান্ড ম্যাথ ফর্মুলাস',
    brandShort: 'CMF',
    brandSub: 'CALCULUS AND MATH FORMULAS',
    session: 'শিক্ষাবর্ষ: ২০২৬–২০২৭',
    slogan: 'THINK • LEARN • CONQUER',
    programTitle: 'CMF ADMISSION WAR 2026–2027',
    programTagline: 'সাতটি বিষয়। একটি লক্ষ্য। (SEVEN SUBJECTS. ONE GOAL.)',
    estd: 'প্রতিষ্ঠিত ২০২৫ • শিখুন এবং জয় করুন',
    heroHeadline: 'আরও স্মার্টভাবে শিখুন। আরও ভালো ফলাফল করুন। আরও বড় সাফল্য অর্জন করুন।',
    heroSubHeadline: 'LEARN SMARTER. PERFORM BETTER. WIN BIGGER.',
    nav: {
      home: 'হোম',
      about: 'CMF সম্পর্কে',
      courses: 'কোর্স ও বিষয়সমূহ',
      admissionWar: 'অ্যাডমিশন ওয়ার ২৬-২৭',
      exams: 'অনলাইন পরীক্ষা',
      practice: 'প্র্যাকটিস টেস্ট',
      results: 'ফলাফল ও লিডারবোর্ড',
      materials: 'স্টাডি ম্যাটেরিয়ালস',
      notices: 'নোটিশ ও ঘোষণা',
      dashboard: 'স্টুডেন্ট ড্যাশবোর্ড',
      admin: 'অ্যাডমিন প্যানেল',
      contact: 'যোগাযোগ',
      login: 'লগইন / নিবন্ধন',
      logout: 'লগআউট'
    },
    cta: {
      registerNow: 'এখনই নিবন্ধন করুন',
      studentLogin: 'শিক্ষার্থী লগইন',
      exploreCourses: 'বিষয়সমূহ দেখুন',
      onlineExam: 'অনলাইন পরীক্ষায় অংশ নিন',
      startExam: 'পরীক্ষা শুরু করুন',
      submitExam: 'পরীক্ষা জমা দিন',
      viewResult: 'ফলাফল দেখুন',
      downloadPdf: 'রিপোর্ট প্রিন্ট / ডাউনলোড'
    },
    sections: {
      featuredSubjects: 'আমাদের ৭টি একাডেমিক ও অ্যাডমিশন বিষয়',
      latestNotices: 'সর্বশেষ নোটিশ ও ঘোষণা',
      upcomingExams: 'আসন্ন অনলাইন পরীক্ষাসমূহ',
      recentResults: 'সাম্প্রতিক প্রকাশিত ফলাফল',
      admissionHighlights: 'CMF অ্যাডমিশন ওয়ার ২০২৬–২০২৭ হাইলাইটস',
      noDataTitle: 'এখনও কোনো তথ্য প্রকাশিত হয়নি',
      noDataDesc: 'অ্যাডমিন প্যানেল থেকে নতুন তথ্য যুক্ত হলে এখানে স্বয়ংক্রিয়ভাবে প্রদর্শিত হবে।'
    },
    auth: {
      loginTitle: 'শিক্ষার্থী ও অ্যাডমিন লগইন',
      registerTitle: 'নতুন শিক্ষার্থী নিবন্ধন (২০২৬–২০২৭)',
      resetTitle: 'পাসওয়ার্ড রিসেট করুন',
      fullName: 'পূর্ণ নাম',
      email: 'ইমেইল ঠিকানা',
      phone: 'মোবাইল নম্বর',
      password: 'পাসওয়ার্ড',
      confirmPassword: 'পাসওয়ার্ড নিশ্চিত করুন',
      institution: 'শিক্ষা প্রতিষ্ঠানের নাম (ঐচ্ছিক)',
      academicLevel: 'শিক্ষা স্তর',
      preferredLang: 'পছন্দের ভাষা',
      submitLogin: 'লগইন করুন',
      submitRegister: 'নিবন্ধন সম্পন্ন করুন',
      sendReset: 'রিসেট লিংক পাঠান',
      forgotPass: 'পাসওয়ার্ড ভুলে গেছেন?',
      switchRegister: 'অ্যাকাউন্ট নেই? নিবন্ধন করুন',
      switchLogin: 'ইতিমধ্যে অ্যাকাউন্ট আছে? লগইন করুন'
    },
    exam: {
      instructions: 'পরীক্ষার নির্দেশাবলি',
      timeLeft: 'অবশিষ্ট সময়',
      questionPalette: 'প্রশ্ন নেভিগেটর',
      answered: 'উত্তর দেওয়া হয়েছে',
      unanswered: 'উত্তর দেওয়া হয়নি',
      markedReview: 'রিভিউয়ের জন্য চিহ্নিত',
      markReviewBtn: 'রিভিউ চিহ্নিত করুন',
      clearResponse: 'উত্তর মুছুন',
      prev: 'পূর্ববর্তী',
      next: 'পরবর্তী',
      totalMarks: 'মোট নম্বর',
      duration: 'সময়কাল',
      negativeMark: 'নেগেটিভ মার্কিং',
      passMark: 'পাস নম্বর',
      writtenUpload: 'হাতে লেখা উত্তরপত্রের ছবি বা PDF লিংক/ফাইল আপলোড করুন',
      writtenText: 'আপনার লিখিত উত্তর বা গাণিতিক সমাধান এখানে লিখুন',
      confirmSubmitTitle: 'আপনি কি পরীক্ষাটি জমা দিতে নিশ্চিত?',
      confirmSubmitDesc: 'জমা দেওয়ার পর আপনি আর উত্তর পরিবর্তন করতে পারবেন না।'
    },
    legal: {
      privacy: 'গোপনীয়তা নীতি (Privacy Policy)',
      terms: 'শর্তাবলি (Terms & Conditions)'
    }
  },
  en: {
    brandName: 'CMF – Calculus and Math Formulas',
    brandShort: 'CMF',
    brandSub: 'CALCULUS AND MATH FORMULAS',
    session: 'Academic Session: 2026–2027',
    slogan: 'THINK • LEARN • CONQUER',
    programTitle: 'CMF ADMISSION WAR 2026–2027',
    programTagline: 'SEVEN SUBJECTS. ONE GOAL.',
    estd: 'ESTD 2025 • LEARN AND WIN',
    heroHeadline: 'LEARN SMARTER. PERFORM BETTER. WIN BIGGER.',
    heroSubHeadline: 'Official Academic & Admission Preparation Platform',
    nav: {
      home: 'Home',
      about: 'About CMF',
      courses: 'Courses & Subjects',
      admissionWar: 'Admission War 26–27',
      exams: 'Online Examination',
      practice: 'Practice Tests',
      results: 'Results & Leaderboard',
      materials: 'Study Materials',
      notices: 'Notices & Announcements',
      dashboard: 'Student Dashboard',
      admin: 'Admin Dashboard',
      contact: 'Contact Us',
      login: 'Login / Register',
      logout: 'Logout'
    },
    cta: {
      registerNow: 'Register Now',
      studentLogin: 'Student Login',
      exploreCourses: 'Explore Courses',
      onlineExam: 'Online Examination',
      startExam: 'Start Examination',
      submitExam: 'Submit Examination',
      viewResult: 'View Result',
      downloadPdf: 'Print / Download Report'
    },
    sections: {
      featuredSubjects: 'Our 7 Academic & Admission Subjects',
      latestNotices: 'Latest Announcements & Notices',
      upcomingExams: 'Upcoming Online Examinations',
      recentResults: 'Recent Published Results',
      admissionHighlights: 'CMF Admission War 2026–2027 Highlights',
      noDataTitle: 'No Records Published Yet',
      noDataDesc: 'Real records will automatically appear here once published from the Admin Dashboard.'
    },
    auth: {
      loginTitle: 'Student & Institutional Login',
      registerTitle: 'New Student Registration (2026–2027)',
      resetTitle: 'Reset Password',
      fullName: 'Full Name',
      email: 'Email Address',
      phone: 'Phone Number',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      institution: 'Educational Institution (Optional)',
      academicLevel: 'Academic Level',
      preferredLang: 'Preferred Language',
      submitLogin: 'Sign In',
      submitRegister: 'Complete Registration',
      sendReset: 'Send Reset Link',
      forgotPass: 'Forgot Password?',
      switchRegister: "Don't have an account? Register",
      switchLogin: 'Already registered? Sign In'
    },
    exam: {
      instructions: 'Examination Instructions',
      timeLeft: 'Remaining Time',
      questionPalette: 'Question Navigator',
      answered: 'Answered',
      unanswered: 'Unanswered',
      markedReview: 'Marked for Review',
      markReviewBtn: 'Mark for Review',
      clearResponse: 'Clear Response',
      prev: 'Previous',
      next: 'Next',
      totalMarks: 'Total Marks',
      duration: 'Duration',
      negativeMark: 'Negative Marking',
      passMark: 'Pass Marks',
      writtenUpload: 'Upload Handwritten Answer Sheet (Image / PDF)',
      writtenText: 'Write your descriptive answer or mathematical solution here',
      confirmSubmitTitle: 'Confirm Examination Submission?',
      confirmSubmitDesc: 'Once submitted, your answers cannot be modified.'
    },
    legal: {
      privacy: 'Privacy Policy',
      terms: 'Terms & Conditions'
    }
  }
};

// ============================================================================
// DEFAULT INSTITUTIONAL CONTENT (Editable via Admin CMS, No Fake History/Stats)
// ============================================================================
const DEFAULT_SITE_SETTINGS = {
  logoUrl: '', // Empty uses clean SVG crest matching 1000050194.png; admin can upload/set custom image URL
  heroIntroBn: 'CMF – ক্যালকুলাস অ্যান্ড ম্যাথ ফর্মুলাস একটি আধুনিক শিক্ষামূলক ও অনলাইন মূল্যায়ন প্ল্যাটফর্ম। এইচএসসি ২০২৬–২০২৭ শিক্ষাবর্ষ এবং বিশ্ববিদ্যালয় ভর্তি প্রস্তুতির জন্য সুশৃঙ্খল পাঠ্যক্রম, অধ্যায়ভিত্তিক রিসোর্স এবং নির্ভুল অনলাইন পরীক্ষার মাধ্যমে শিক্ষার্থীদের মেধা বিকাশে আমরা প্রতিশ্রুতিবদ্ধ।',
  heroIntroEn: 'CMF – Calculus and Math Formulas is a dedicated academic learning and online examination platform. Designed for HSC 2026–2027 and university admission candidates, we provide structured study resources, competitive assessments, and transparent performance analytics.',
  aboutIntroBn: 'CMF – Calculus and Math Formulas শিক্ষার্থীদের গাণিতিক ও বৈজ্ঞানিক ভিত্তি সুদৃঢ় করার লক্ষ্যে প্রতিষ্ঠিত একটি ডিজিটাল শিক্ষা প্ল্যাটফর্ম।',
  aboutIntroEn: 'CMF – Calculus and Math Formulas is a digital educational initiative built to strengthen analytical, mathematical, and scientific foundations for students.',
  missionBn: 'সঠিক দিকনির্দেশনা, মানসম্মত অনুশীলন এবং প্রযুক্তি-নির্ভর মূল্যায়নের মাধ্যমে প্রতিটি শিক্ষার্থীকে একাডেমিক ও ভর্তি পরীক্ষার জন্য আত্মবিশ্বাসী করে তোলা।',
  missionEn: 'To empower students for board and competitive admission examinations through structured guidance, rigorous practice, and technology-driven assessments.',
  visionBn: 'বাংলাদেশের শিক্ষার্থীদের জন্য একটি নির্ভরযোগ্য, স্বচ্ছ এবং মানসম্মত ডিজিটাল একাডেমিক ও পরীক্ষা প্ল্যাটফর্ম গড়ে তোলা।',
  visionEn: 'To build a reliable, transparent, and high-standard digital academic and examination ecosystem for learners.',
  objectivesBn: '১. ৭টি মূল বিষয়ে অধ্যায়ভিত্তিক স্পষ্ট ধারণা তৈরি।\n২. নিয়মিত MCQ ও লিখিত পরীক্ষার মাধ্যমে সময় ব্যবস্থাপনা দক্ষতা বৃদ্ধি।\n৩. বিস্তারিত ফলাফল বিশ্লেষণের মাধ্যমে দুর্বলতা চিহ্নিত ও সমাধান।',
  objectivesEn: '1. Build chapter-wise conceptual clarity across 7 core subjects.\n2. Improve exam temperament through regular MCQ and written tests.\n3. Identify and overcome weaknesses via detailed performance analytics.',
  philosophyBn: 'মুখস্থনির্ভরতার পরিবর্তে মৌলিক ধারণা অনুধাবন, নিয়মিত অনুশীলন এবং বিশ্লেষণাত্মক চিন্তার মাধ্যমে সাফল্য অর্জন—THINK • LEARN • CONQUER।',
  philosophyEn: 'Achieving excellence through conceptual clarity, consistent practice, and analytical problem-solving rather than rote memorization—THINK • LEARN • CONQUER.',
  contactEmail: '',
  contactPhone: '',
  facebookUrl: '',
  youtubeUrl: '',
  telegramUrl: ''
};

// ============================================================================
// CUSTOM SVG EMBLEM MATCHING UPLOADED CMF LOGO (1000050194.png)
// Replaceable dynamically via Admin Settings without layout changes
// ============================================================================
const CmfLogo = ({ customLogoUrl, size = 56, className = '' }) => {
  if (customLogoUrl) {
    return (
      <img
        src={customLogoUrl}
        alt="CMF – Calculus and Math Formulas Official Logo"
        style={{ width: size, height: size }}
        className={`rounded-full object-cover border-2 border-[#0A2342] bg-white shadow-sm shrink-0 ${className}`}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={`shrink-0 ${className}`}
      aria-label="CMF – Calculus and Math Formulas Emblem"
    >
      {/* Outer Crest Ring */}
      <circle cx="100" cy="100" r="95" fill="#FFFFFF" stroke="#0A2342" strokeWidth="6" />
      <circle cx="100" cy="100" r="88" fill="none" stroke="#008080" strokeWidth="2" />

      {/* Top Arc Text Path */}
      <defs>
        <path id="topArc" d="M 26,100 A 74,74 0 1,1 174,100" />
      </defs>
      <text fill="#0A2342" fontSize="13.5" fontWeight="800" letterSpacing="1.4">
        <textPath href="#topArc" startOffset="50%" textAnchor="middle">
          CALCULUS AND MATH FORMULAS
        </textPath>
      </text>

      {/* Gold Sunburst Rays behind Mortarboard */}
      <g stroke="#D97706" strokeWidth="2.5" strokeLinecap="round">
        <line x1="100" y1="36" x2="100" y2="50" />
        <line x1="82" y1="40" x2="88" y2="53" />
        <line x1="118" y1="40" x2="112" y2="53" />
        <line x1="66" y1="49" x2="76" y2="60" />
        <line x1="134" y1="49" x2="124" y2="60" />
        <line x1="56" y1="62" x2="68" y2="69" />
        <line x1="144" y1="62" x2="132" y2="69" />
      </g>

      {/* Teal Graduation Cap */}
      <polygon points="100,52 138,67 100,82 62,67" fill="#008080" />
      <path d="M 76,73 L 76,88 Q 100,97 124,88 L 124,73" fill="#0D9488" />
      <line x1="133" y1="69" x2="133" y2="87" stroke="#D97706" strokeWidth="2.2" />
      <circle cx="133" cy="89" r="2.5" fill="#D97706" />

      {/* Integral & Pi Symbols */}
      <text x="36" y="106" fill="#0A2342" fontSize="24" fontFamily="Georgia, serif" fontWeight="bold">
        ∫
      </text>
      <text x="150" y="106" fill="#0A2342" fontSize="22" fontFamily="Georgia, serif" fontWeight="bold">
        π
      </text>

      {/* Open Book Pages (Navy & Teal) */}
      <path d="M 100,118 Q 78,104 56,110 Q 76,114 100,125 Q 124,114 144,110 Q 122,104 100,118 Z" fill="#0A2342" />
      <path d="M 100,126 Q 80,114 60,119 Q 78,123 100,132 Q 122,123 140,119 Q 120,114 100,126 Z" fill="#008080" />

      {/* ESTD 2025 */}
      <line x1="32" y1="122" x2="56" y2="122" stroke="#008080" strokeWidth="1.5" />
      <text x="44" y="133" fill="#0A2342" fontSize="9.5" fontWeight="800" textAnchor="middle">
        ESTD
      </text>
      <line x1="32" y1="137" x2="56" y2="137" stroke="#008080" strokeWidth="1.5" />

      <line x1="144" y1="122" x2="168" y2="122" stroke="#008080" strokeWidth="1.5" />
      <text x="156" y="133" fill="#0A2342" fontSize="9.5" fontWeight="800" textAnchor="middle">
        2025
      </text>
      <line x1="144" y1="137" x2="168" y2="137" stroke="#008080" strokeWidth="1.5" />

      {/* Bold CMF Monogram */}
      <text x="100" y="157" fill="#0A2342" fontSize="28" fontFamily="Georgia, serif" fontWeight="900" textAnchor="middle" letterSpacing="1">
        CMF
      </text>

      {/* 5 Gold Stars */}
      <text x="100" y="168" fill="#D97706" fontSize="10" textAnchor="middle" letterSpacing="2">
        ★★★★★
      </text>

      {/* Bottom Motto */}
      <text x="100" y="180" fill="#0A2342" fontSize="8.5" fontWeight="800" textAnchor="middle" letterSpacing="1">
        LEARN AND WIN
      </text>
    </svg>
  );
};

// ============================================================================
// UTILITY FUNCTIONS (Shuffling, CSV Export, Tie-Breaking Ranking, ID Generator)
// ============================================================================
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function generateStudentCode() {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `CMF-2026-${randomNum}`;
}

function formatSeconds(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function exportToCsv(filename, rows) {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((fieldName) => {
          const val = row[fieldName] ?? '';
          const escaped = String(val).replace(/"/g, '""');
          return `"${escaped}"`;
        })
        .join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Language & Navigation State (Bangla Default)
  const [lang, setLang] = useState('bn');
  const [activePage, setActivePage] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Toast Notification Banner (No browser alert/confirm allowed)
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  // Authentication & User Profile State
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  // Real-time Firestore Collections State
  const [siteSettings, setSiteSettings] = useState(DEFAULT_SITE_SETTINGS);
  const [allUsers, setAllUsers] = useState([]);
  const [exams, setExams] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [notices, setNotices] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);

  // Active Examination Taking State
  const [activeExamSession, setActiveExamSession] = useState(null);

  const t = TRANSLATIONS[lang];
  const isRegisteredUser = firebaseUser && !firebaseUser.isAnonymous && userProfile;
  const isAdminRole =
    isRegisteredUser && ['super_admin', 'admin', 'examiner'].includes(userProfile?.role);
  const isSuperAdmin = isRegisteredUser && userProfile?.role === 'super_admin';

  // --------------------------------------------------------------------------
  // 1. FIREBASE AUTHENTICATION LIFECYCLE (RULE 3: Auth FIRST before Firestore)
  // --------------------------------------------------------------------------
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // --------------------------------------------------------------------------
  // 2. REAL-TIME FIRESTORE LISTENERS (Guarded by firebaseUser, Rule 1 & Rule 2)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!firebaseUser) return;

    const unsubs = [];

    // Site Settings
    unsubs.push(
      onSnapshot(
        getPublicDoc('settings', 'siteConfig'),
        (snap) => {
          if (snap.exists()) {
            setSiteSettings((prev) => ({ ...prev, ...snap.data() }));
          }
        },
        (err) => console.error('Settings sync error:', err)
      )
    );

    // Users collection (to track current user profile, student count, and super_admin existence)
    unsubs.push(
      onSnapshot(
        getPublicCol('users'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setAllUsers(list);
          const me = list.find((u) => u.uid === firebaseUser.uid || u.id === firebaseUser.uid);
          setUserProfile(me || null);
          if (me?.preferredLanguage && (me.preferredLanguage === 'bn' || me.preferredLanguage === 'en')) {
            setLang(me.preferredLanguage);
          }
        },
        (err) => console.error('Users sync error:', err)
      )
    );

    // Examinations
    unsubs.push(
      onSnapshot(
        getPublicCol('exams'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setExams(list);
        },
        (err) => console.error('Exams sync error:', err)
      )
    );

    // Question Bank
    unsubs.push(
      onSnapshot(
        getPublicCol('questions'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setQuestions(list);
        },
        (err) => console.error('Questions sync error:', err)
      )
    );

    // Submissions / Results
    unsubs.push(
      onSnapshot(
        getPublicCol('submissions'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));
          setSubmissions(list);
        },
        (err) => console.error('Submissions sync error:', err)
      )
    );

    // Study Materials
    unsubs.push(
      onSnapshot(
        getPublicCol('materials'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setMaterials(list);
        },
        (err) => console.error('Materials sync error:', err)
      )
    );

    // Notices
    unsubs.push(
      onSnapshot(
        getPublicCol('notices'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => {
            if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
            return (b.date || '').localeCompare(a.date || '');
          });
          setNotices(list);
        },
        (err) => console.error('Notices sync error:', err)
      )
    );

    // Course Chapters
    unsubs.push(
      onSnapshot(
        getPublicCol('chapters'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (a.order || 0) - (b.order || 0));
          setChapters(list);
        },
        (err) => console.error('Chapters sync error:', err)
      )
    );

    // Audit Logs
    unsubs.push(
      onSnapshot(
        getPublicCol('auditLogs'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
          setAuditLogs(list);
        },
        (err) => console.error('Audit logs sync error:', err)
      )
    );

    // Contact Messages
    unsubs.push(
      onSnapshot(
        getPublicCol('contactMessages'),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setContactMessages(list);
        },
        (err) => console.error('Contact messages sync error:', err)
      )
    );

    return () => unsubs.forEach((u) => u());
  }, [firebaseUser]);

  // Audit logger helper for administrative accountability
  const logAdminAction = async (action, details) => {
    if (!userProfile) return;
    try {
      await addDoc(getPublicCol('auditLogs'), {
        actorUid: userProfile.uid,
        actorName: userProfile.fullName,
        actorRole: userProfile.role,
        action,
        details,
        timestamp: new Date().toISOString()
      });
    } catch (e) {
      console.error('Audit log write failed:', e);
    }
  };

  // Language Switcher Handler (Preserves all user & exam states)
  const toggleLanguage = () => {
    setLang((prev) => (prev === 'bn' ? 'en' : 'bn'));
  };

  // Logout Handler
  const handleLogout = async () => {
    try {
      await signOut(auth);
      await signInAnonymously(auth);
      setUserProfile(null);
      setActivePage('home');
      showToast(
        lang === 'bn' ? 'সফলভাবে লগআউট সম্পন্ন হয়েছে।' : 'Signed out successfully.',
        'success'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Start Examination Handler (With duplicate submission & suspension safeguards)
  const handleStartExam = (exam) => {
    if (!isRegisteredUser) {
      showToast(
        lang === 'bn'
          ? 'পরীক্ষায় অংশ নিতে অনুগ্রহ করে লগইন বা নিবন্ধন করুন।'
          : 'Please login or register to take an examination.',
        'warning'
      );
      setActivePage('login');
      return;
    }

    if (userProfile.suspended) {
      showToast(
        lang === 'bn'
          ? 'আপনার অ্যাকাউন্টটি সাময়িকভাবে স্থগিত করা হয়েছে। অ্যাডমিনের সাথে যোগাযোগ করুন।'
          : 'Your account is currently suspended. Please contact administration.',
        'error'
      );
      return;
    }

    const alreadySubmitted = submissions.some(
      (s) => s.examId === exam.id && s.studentUid === userProfile.uid && !exam.isPractice
    );
    if (alreadySubmitted) {
      showToast(
        lang === 'bn'
          ? 'আপনি ইতিমধ্যে এই পরীক্ষায় অংশগ্রহণ করেছেন। ড্যাশবোর্ড থেকে ফলাফল দেখুন।'
          : 'You have already submitted this examination. View your result in the dashboard.',
        'warning'
      );
      setActivePage('dashboard');
      return;
    }

    const examQuestions = questions.filter((q) => q.examId === exam.id);
    if (examQuestions.length === 0) {
      showToast(
        lang === 'bn'
          ? 'এই পরীক্ষায় এখনও কোনো প্রশ্ন যুক্ত করা হয়নি।'
          : 'No questions have been added to this examination yet.',
        'warning'
      );
      return;
    }

    // Prepare randomized question & option orders if configured
    const orderedQuestions = exam.randomizeQuestions ? shuffleArray(examQuestions) : examQuestions;
    const preparedQuestions = orderedQuestions.map((q) => {
      if (q.type === 'mcq' && Array.isArray(q.options)) {
        const indexedOptions = q.options.map((opt, idx) => ({ text: opt, originalIndex: idx }));
        return {
          ...q,
          displayOptions: exam.randomizeOptions ? shuffleArray(indexedOptions) : indexedOptions
        };
      }
      return q;
    });

    setActiveExamSession({
      exam,
      questions: preparedQuestions,
      startedAt: Date.now()
    });
    setActivePage('examRoom');
  };

  // Navigate helper
  const navigateTo = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <CmfLogo size={80} className="animate-pulse mb-4" />
        <p className="text-[#0A2342] font-bold text-lg">CMF – Calculus and Math Formulas</p>
        <p className="text-slate-500 text-sm mt-1">
          {lang === 'bn' ? 'সিস্টেম লোড হচ্ছে...' : 'Initializing Institutional Platform...'}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      {/* Global Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 max-w-md px-5 py-3.5 rounded-lg shadow-xl border flex items-center gap-3 transition-all ${
            toast.type === 'error'
              ? 'bg-red-950 text-white border-red-700'
              : toast.type === 'success'
              ? 'bg-[#0A2342] text-white border-[#0D9488]'
              : toast.type === 'warning'
              ? 'bg-amber-900 text-white border-amber-500'
              : 'bg-slate-900 text-white border-slate-700'
          }`}
        >
          <AlertCircle className="w-5 h-5 text-[#F59E0B] shrink-0" />
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* ====================================================================
          TOP INSTITUTIONAL UTILITY BAR
         ==================================================================== */}
      <div className="bg-[#0A2342] text-white text-xs border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <span className="font-semibold text-[#F59E0B] tracking-wide">{t.session}</span>
            <span className="hidden md:inline text-slate-300">|</span>
            <span className="hidden md:inline font-medium tracking-wider text-teal-300">
              {t.slogan}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Bilingual Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 bg-[#008080] hover:bg-[#0D9488] text-white px-3 py-1 rounded font-semibold transition cursor-pointer"
              title="Switch Language / ভাষা পরিবর্তন করুন"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'বাংলা | English' : 'English | বাংলা'}</span>
            </button>

            {isRegisteredUser ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigateTo('dashboard')}
                  className="bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded font-medium flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>{userProfile.studentCode || userProfile.fullName}</span>
                </button>
                {isAdminRole && (
                  <button
                    onClick={() => navigateTo('admin')}
                    className="bg-[#D97706] hover:bg-amber-600 text-white px-2.5 py-1 rounded font-semibold flex items-center gap-1"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>{t.nav.admin}</span>
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => navigateTo('login')}
                className="text-amber-300 hover:text-white font-semibold underline"
              >
                {t.nav.login}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ====================================================================
          MAIN INSTITUTIONAL HEADER & NAVIGATION
         ==================================================================== */}
      {activePage !== 'examRoom' && (
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between h-20">
              {/* Brand Crest & Name */}
              <button
                onClick={() => navigateTo('home')}
                className="flex items-center gap-3 text-left group focus:outline-none"
              >
                <CmfLogo customLogoUrl={siteSettings.logoUrl} size={54} />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl sm:text-2xl font-extrabold text-[#0A2342] tracking-tight">
                      CMF
                    </span>
                    <span className="hidden sm:inline-block text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 text-[#008080] border border-teal-200">
                      ESTD 2025
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-700 leading-tight">
                    CALCULUS AND MATH FORMULAS
                  </p>
                </div>
              </button>

              {/* Desktop Navigation Links */}
              <nav className="hidden xl:flex items-center gap-1">
                {[
                  { key: 'home', label: t.nav.home },
                  { key: 'about', label: t.nav.about },
                  { key: 'courses', label: t.nav.courses },
                  { key: 'admissionWar', label: t.nav.admissionWar, highlight: true },
                  { key: 'exams', label: t.nav.exams },
                  { key: 'practice', label: t.nav.practice },
                  { key: 'results', label: t.nav.results },
                  { key: 'materials', label: t.nav.materials },
                  { key: 'notices', label: t.nav.notices },
                  { key: 'contact', label: t.nav.contact }
                ].map((item) => (
                  <button
                    key={item.key}
                    onClick={() => navigateTo(item.key)}
                    className={`px-3 py-2 rounded-md text-sm font-semibold transition ${
                      activePage === item.key
                        ? 'bg-[#0A2342] text-white'
                        : item.highlight
                        ? 'text-[#008080] bg-teal-50 hover:bg-teal-100'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-[#0A2342]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>

              {/* Auth Action & Mobile Hamburger */}
              <div className="flex items-center gap-2">
                {isRegisteredUser ? (
                  <div className="hidden sm:flex items-center gap-2">
                    <button
                      onClick={() => navigateTo('dashboard')}
                      className={`px-3.5 py-2 rounded-lg text-sm font-bold border transition ${
                        activePage === 'dashboard'
                          ? 'bg-[#008080] text-white border-[#008080]'
                          : 'bg-white text-[#0A2342] border-slate-300 hover:border-[#0A2342]'
                      }`}
                    >
                      {t.nav.dashboard}
                    </button>
                    <button
                      onClick={handleLogout}
                      className="p-2 text-slate-500 hover:text-red-600 rounded-lg hover:bg-red-50 transition"
                      title={t.nav.logout}
                    >
                      <LogOut className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => navigateTo('login')}
                    className="hidden sm:flex items-center gap-2 bg-[#0A2342] hover:bg-[#0F2C59] text-white px-4 py-2.5 rounded-lg text-sm font-bold shadow-sm transition"
                  >
                    <LogIn className="w-4 h-4 text-[#F59E0B]" />
                    <span>{t.nav.login}</span>
                  </button>
                )}

                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="xl:hidden p-2.5 rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200"
                  aria-label="Toggle Menu"
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </div>
          </div>

          {/* Mobile / Tablet Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="xl:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-1.5 shadow-lg">
              {[
                { key: 'home', label: t.nav.home },
                { key: 'about', label: t.nav.about },
                { key: 'courses', label: t.nav.courses },
                { key: 'admissionWar', label: t.nav.admissionWar },
                { key: 'exams', label: t.nav.exams },
                { key: 'practice', label: t.nav.practice },
                { key: 'results', label: t.nav.results },
                { key: 'materials', label: t.nav.materials },
                { key: 'notices', label: t.nav.notices },
                { key: 'contact', label: t.nav.contact }
              ].map((item) => (
                <button
                  key={item.key}
                  onClick={() => navigateTo(item.key)}
                  className={`block w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold ${
                    activePage === item.key
                      ? 'bg-[#0A2342] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}

              <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
                {isRegisteredUser ? (
                  <>
                    <button
                      onClick={() => navigateTo('dashboard')}
                      className="w-full py-2.5 px-4 rounded-lg bg-[#008080] text-white font-bold text-sm text-center"
                    >
                      {t.nav.dashboard}
                    </button>
                    {isAdminRole && (
                      <button
                        onClick={() => navigateTo('admin')}
                        className="w-full py-2.5 px-4 rounded-lg bg-[#D97706] text-white font-bold text-sm text-center"
                      >
                        {t.nav.admin}
                      </button>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full py-2.5 px-4 rounded-lg border border-red-200 text-red-700 font-bold text-sm text-center"
                    >
                      {t.nav.logout}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => navigateTo('login')}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#0A2342] text-white font-bold text-sm text-center"
                  >
                    {t.nav.login}
                  </button>
                )}
              </div>
            </div>
          )}
        </header>
      )}

      {/* ====================================================================
          MAIN CONTENT VIEWPORT (SWITCH CASE ROUTING)
         ==================================================================== */}
      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            lang={lang}
            t={t}
            siteSettings={siteSettings}
            exams={exams}
            notices={notices}
            submissions={submissions}
            isRegisteredUser={isRegisteredUser}
            navigateTo={navigateTo}
            handleStartExam={handleStartExam}
          />
        )}

        {activePage === 'about' && (
          <AboutPage lang={lang} t={t} siteSettings={siteSettings} navigateTo={navigateTo} />
        )}

        {activePage === 'courses' && (
          <CoursesPage
            lang={lang}
            t={t}
            chapters={chapters}
            materials={materials}
            exams={exams}
            submissions={submissions}
            userProfile={userProfile}
            handleStartExam={handleStartExam}
            navigateTo={navigateTo}
          />
        )}

        {activePage === 'admissionWar' && (
          <AdmissionWarPage
            lang={lang}
            t={t}
            exams={exams}
            submissions={submissions}
            materials={materials}
            handleStartExam={handleStartExam}
            navigateTo={navigateTo}
          />
        )}

        {activePage === 'exams' && (
          <ExamsListPage
            lang={lang}
            t={t}
            exams={exams}
            submissions={submissions}
            userProfile={userProfile}
            handleStartExam={handleStartExam}
            navigateTo={navigateTo}
          />
        )}

        {activePage === 'practice' && (
          <PracticePage
            lang={lang}
            t={t}
            exams={exams}
            questions={questions}
            showToast={showToast}
          />
        )}

        {activePage === 'examRoom' && activeExamSession && (
          <ExamTakingRoom
            lang={lang}
            t={t}
            session={activeExamSession}
            userProfile={userProfile}
            showToast={showToast}
            onFinish={() => {
              setActiveExamSession(null);
              navigateTo('dashboard');
            }}
          />
        )}

        {activePage === 'results' && (
          <ResultsLeaderboardPage
            lang={lang}
            t={t}
            exams={exams}
            submissions={submissions}
            userProfile={userProfile}
          />
        )}

        {activePage === 'materials' && (
          <StudyMaterialsPage lang={lang} t={t} materials={materials} />
        )}

        {activePage === 'notices' && <NoticesPage lang={lang} t={t} notices={notices} />}

        {activePage === 'dashboard' && (
          <StudentDashboardPage
            lang={lang}
            t={t}
            userProfile={userProfile}
            isRegisteredUser={isRegisteredUser}
            exams={exams}
            submissions={submissions}
            handleStartExam={handleStartExam}
            navigateTo={navigateTo}
            showToast={showToast}
          />
        )}

        {activePage === 'admin' && (
          <AdminDashboardPage
            lang={lang}
            t={t}
            firebaseUser={firebaseUser}
            userProfile={userProfile}
            isAdminRole={isAdminRole}
            isSuperAdmin={isSuperAdmin}
            allUsers={allUsers}
            exams={exams}
            questions={questions}
            submissions={submissions}
            materials={materials}
            notices={notices}
            chapters={chapters}
            siteSettings={siteSettings}
            auditLogs={auditLogs}
            contactMessages={contactMessages}
            logAdminAction={logAdminAction}
            showToast={showToast}
            navigateTo={navigateTo}
          />
        )}

        {activePage === 'contact' && (
          <ContactPage
            lang={lang}
            t={t}
            siteSettings={siteSettings}
            showToast={showToast}
          />
        )}

        {activePage === 'login' && (
          <AuthPage
            lang={lang}
            t={t}
            allUsers={allUsers}
            showToast={showToast}
            onSuccess={() => navigateTo('dashboard')}
          />
        )}

        {activePage === 'privacy' && <LegalPage lang={lang} type="privacy" />}
        {activePage === 'terms' && <LegalPage lang={lang} type="terms" />}
      </main>

      {/* ====================================================================
          CONSISTENT INSTITUTIONAL FOOTER
         ==================================================================== */}
      {activePage !== 'examRoom' && (
        <footer className="bg-[#0A2342] text-slate-300 border-t-4 border-[#D97706] mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Column 1: Institutional Crest & Slogan */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <CmfLogo customLogoUrl={siteSettings.logoUrl} size={56} />
                  <div>
                    <h3 className="text-white font-extrabold text-lg">CMF</h3>
                    <p className="text-xs text-teal-300 font-semibold">
                      CALCULUS AND MATH FORMULAS
                    </p>
                  </div>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {lang === 'bn'
                    ? 'এইচএসসি ২০২৬–২০২৭ এবং বিশ্ববিদ্যালয় ভর্তি প্রস্তুতির জন্য একটি সুশৃঙ্খল একাডেমিক ও অনলাইন পরীক্ষা প্ল্যাটফর্ম।'
                    : 'A structured academic learning and online examination platform for HSC 2026–2027 and university admission preparation.'}
                </p>
                <div className="inline-block px-3 py-1 rounded bg-white/10 text-[#F59E0B] text-xs font-bold tracking-widest">
                  {t.slogan}
                </div>
              </div>

              {/* Column 2: Quick Academic Links */}
              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-b border-slate-700 pb-2">
                  {lang === 'bn' ? 'একাডেমিক কার্যক্রম' : 'Academic Navigation'}
                </h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <button onClick={() => navigateTo('courses')} className="hover:text-[#F59E0B] transition">
                      {t.nav.courses}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => navigateTo('admissionWar')} className="hover:text-[#F59E0B] transition">
                      {t.nav.admissionWar}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => navigateTo('exams')} className="hover:text-[#F59E0B] transition">
                      {t.nav.exams}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => navigateTo('practice')} className="hover:text-[#F59E0B] transition">
                      {t.nav.practice}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => navigateTo('results')} className="hover:text-[#F59E0B] transition">
                      {t.nav.results}
                    </button>
                  </li>
                </ul>
              </div>

              {/* Column 3: 7 Core Subjects */}
              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-b border-slate-700 pb-2">
                  {lang === 'bn' ? '৭টি মূল বিষয়' : '7 Core Subjects'}
                </h4>
                <ul className="space-y-1.5 text-sm">
                  {SUBJECTS.map((sub) => (
                    <li key={sub.id}>
                      <button
                        onClick={() => navigateTo('courses')}
                        className="hover:text-teal-300 transition flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488]" />
                        <span>{lang === 'bn' ? sub.bn : sub.en}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 4: Institution & Legal */}
              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-b border-slate-700 pb-2">
                  {lang === 'bn' ? 'প্রতিষ্ঠান ও নীতিমালা' : 'Institution & Policies'}
                </h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <button onClick={() => navigateTo('about')} className="hover:text-[#F59E0B] transition">
                      {t.nav.about}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => navigateTo('notices')} className="hover:text-[#F59E0B] transition">
                      {t.nav.notices}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => navigateTo('contact')} className="hover:text-[#F59E0B] transition">
                      {t.nav.contact}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => navigateTo('privacy')} className="hover:text-[#F59E0B] transition">
                      {t.legal.privacy}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => navigateTo('terms')} className="hover:text-[#F59E0B] transition">
                      {t.legal.terms}
                    </button>
                  </li>
                  <li>
                    <button onClick={() => navigateTo('admin')} className="text-amber-300 hover:text-amber-200 transition flex items-center gap-1.5 pt-1">
                      <Shield className="w-3.5 h-3.5" />
                      <span>{t.nav.admin}</span>
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
              <p>
                © {new Date().getFullYear()} CMF – Calculus and Math Formulas.{' '}
                {lang === 'bn' ? 'সর্বস্বত্ব সংরক্ষিত।' : 'All rights reserved.'}
              </p>
              <p className="font-semibold text-teal-400">
                {t.programTitle} | {t.estd}
              </p>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

// ============================================================================
// 1. HOME PAGE COMPONENT (Authentic data only, zero fake stats/testimonials)
// ============================================================================
function HomePage({
  lang,
  t,
  siteSettings,
  exams,
  notices,
  submissions,
  isRegisteredUser,
  navigateTo,
  handleStartExam
}) {
  const publishedNotices = notices.filter((n) => n.status === 'published').slice(0, 4);
  const activeExams = exams.filter((e) => e.published && !e.isPractice).slice(0, 4);
  const publishedResults = submissions.filter((s) => s.resultPublished).slice(0, 5);

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-[#0A2342] via-[#0F2C59] to-[#0A2342] text-white border-b-4 border-[#008080]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-teal-400/30 text-teal-200 text-xs sm:text-sm font-bold tracking-wide">
                <Award className="w-4 h-4 text-[#F59E0B]" />
                <span>{t.programTitle} • {t.session}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight">
                {t.heroHeadline}
              </h1>

              <p className="text-sm sm:text-base font-bold tracking-widest text-[#F59E0B] uppercase">
                {t.heroSubHeadline} • {t.slogan}
              </p>

              <p className="text-slate-200 text-base sm:text-lg leading-relaxed max-w-3xl">
                {lang === 'bn' ? siteSettings.heroIntroBn : siteSettings.heroIntroEn}
              </p>

              {/* 4 Primary Institutional CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                {!isRegisteredUser ? (
                  <>
                    <button
                      onClick={() => navigateTo('login')}
                      className="px-6 py-3.5 rounded-lg bg-[#008080] hover:bg-[#0D9488] text-white font-bold text-sm sm:text-base shadow-lg flex items-center gap-2 transition"
                    >
                      <UserPlus className="w-5 h-5" />
                      <span>{t.cta.registerNow}</span>
                    </button>
                    <button
                      onClick={() => navigateTo('login')}
                      className="px-6 py-3.5 rounded-lg bg-white text-[#0A2342] hover:bg-slate-100 font-bold text-sm sm:text-base shadow flex items-center gap-2 transition"
                    >
                      <LogIn className="w-5 h-5 text-[#008080]" />
                      <span>{t.cta.studentLogin}</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => navigateTo('dashboard')}
                    className="px-6 py-3.5 rounded-lg bg-[#008080] hover:bg-[#0D9488] text-white font-bold text-sm sm:text-base shadow-lg flex items-center gap-2 transition"
                  >
                    <BarChart2 className="w-5 h-5" />
                    <span>{t.nav.dashboard}</span>
                  </button>
                )}

                <button
                  onClick={() => navigateTo('courses')}
                  className="px-5 py-3.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm sm:text-base flex items-center gap-2 transition"
                >
                  <BookOpen className="w-5 h-5 text-[#F59E0B]" />
                  <span>{t.cta.exploreCourses}</span>
                </button>

                <button
                  onClick={() => navigateTo('exams')}
                  className="px-5 py-3.5 rounded-lg bg-[#D97706] hover:bg-amber-600 text-white font-bold text-sm sm:text-base shadow flex items-center gap-2 transition"
                >
                  <FileText className="w-5 h-5" />
                  <span>{t.cta.onlineExam}</span>
                </button>
              </div>
            </div>

            {/* Official Crest Card */}
            <div className="lg:col-span-4 flex justify-center">
              <div className="bg-white/95 text-[#0A2342] p-8 rounded-2xl shadow-2xl border-2 border-[#D97706] text-center max-w-sm w-full">
                <div className="flex justify-center mb-4">
                  <CmfLogo customLogoUrl={siteSettings.logoUrl} size={136} />
                </div>
                <h2 className="text-xl font-black tracking-tight text-[#0A2342]">
                  CALCULUS AND MATH FORMULAS
                </h2>
                <p className="text-xs font-bold text-[#008080] tracking-widest mt-1">
                  {t.estd}
                </p>
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <p className="text-xs font-extrabold text-[#D97706] tracking-wider">
                    {t.programTitle}
                  </p>
                  <p className="text-xs text-slate-600 font-semibold mt-1">
                    {t.programTagline}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7 Core Subjects Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#008080]">
              HSC 2026–2027 & ADMISSION SYLLABUS
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A2342] mt-1">
              {t.sections.featuredSubjects}
            </h2>
          </div>
          <button
            onClick={() => navigateTo('courses')}
            className="text-sm font-bold text-[#008080] hover:text-[#0A2342] flex items-center gap-1"
          >
            <span>{lang === 'bn' ? 'সব বিষয় বিস্তারিত দেখুন' : 'View All Subjects'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SUBJECTS.map((sub, idx) => (
            <div
              key={sub.id}
              onClick={() => navigateTo('courses')}
              className="bg-white rounded-xl border border-slate-200 hover:border-[#008080] p-6 shadow-sm hover:shadow-md transition cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="w-10 h-10 rounded-lg bg-[#0A2342] text-white font-extrabold flex items-center justify-center text-sm group-hover:bg-[#008080] transition">
                  0{idx + 1}
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded bg-slate-100 text-slate-600">
                  {sub.code}
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-[#0A2342] group-hover:text-[#008080] transition">
                {lang === 'bn' ? sub.bn : sub.en}
              </h3>
              <p className="text-xs font-semibold text-slate-500 mt-1">
                {lang === 'bn' ? sub.en : sub.bn}
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#008080]">
                <span>{lang === 'bn' ? 'অধ্যায় ও পরীক্ষা' : 'Chapters & Exams'}</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CMF Admission War 2026-2027 Banner */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-[#0A2342] rounded-2xl p-8 sm:p-10 text-white shadow-xl border-l-8 border-[#D97706]">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-3xl">
                <span className="px-3 py-1 rounded bg-[#D97706] text-white text-xs font-extrabold uppercase tracking-wider">
                  {t.sections.admissionHighlights}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold">{t.programTitle}</h2>
                <p className="text-teal-300 font-bold text-sm sm:text-base">
                  {t.programTagline} • {t.slogan}
                </p>
                <p className="text-slate-300 text-sm leading-relaxed">
                  {lang === 'bn'
                    ? 'ঢাকা বিশ্ববিদ্যালয় (বিজ্ঞান ইউনিট), বুয়েট, মেডিকেল এবং জিএসটি গুচ্ছ ভর্তি পরীক্ষার আলাদা মানবণ্টন ও প্রশ্নের ধরন অনুযায়ী বিশেষ মডেল টেস্ট এবং সাপ্তাহিক রুটিন।'
                    : 'Dedicated weekly routine and configurable admission model tests tailored to DU Science Unit, BUET, Medical, and GST examination patterns.'}
                </p>
              </div>
              <button
                onClick={() => navigateTo('admissionWar')}
                className="px-6 py-3.5 rounded-lg bg-[#008080] hover:bg-[#0D9488] text-white font-bold text-sm whitespace-nowrap shadow-md transition"
              >
                {lang === 'bn' ? 'অ্যাডমিশন ওয়ার রুটিন ও পরীক্ষা দেখুন' : 'Explore Admission War'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Live Announcements, Upcoming Examinations, and Recent Results (Real Data Only) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Latest Notices */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-[#0A2342] flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#D97706]" />
                <span>{t.sections.latestNotices}</span>
              </h3>
              <button
                onClick={() => navigateTo('notices')}
                className="text-xs font-bold text-[#008080] hover:underline"
              >
                {lang === 'bn' ? 'সব নোটিশ' : 'All'}
              </button>
            </div>

            <div className="flex-1 py-4 space-y-3">
              {publishedNotices.length === 0 ? (
                <EmptyStateBox
                  title={t.sections.noDataTitle}
                  desc={t.sections.noDataDesc}
                />
              ) : (
                publishedNotices.map((notice) => (
                  <div
                    key={notice.id}
                    onClick={() => navigateTo('notices')}
                    className="p-3.5 rounded-lg bg-slate-50 hover:bg-teal-50/50 border border-slate-200 cursor-pointer transition"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-semibold text-slate-500">{notice.date}</span>
                      {notice.pinned && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                          {lang === 'bn' ? 'গুরুত্বপূর্ণ' : 'Pinned'}
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-sm text-[#0A2342] line-clamp-2">
                      {lang === 'bn' ? notice.titleBn || notice.titleEn : notice.titleEn || notice.titleBn}
                    </h4>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Upcoming / Active Examinations */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-[#0A2342] flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#008080]" />
                <span>{t.sections.upcomingExams}</span>
              </h3>
              <button
                onClick={() => navigateTo('exams')}
                className="text-xs font-bold text-[#008080] hover:underline"
              >
                {lang === 'bn' ? 'সব পরীক্ষা' : 'All'}
              </button>
            </div>

            <div className="flex-1 py-4 space-y-3">
              {activeExams.length === 0 ? (
                <EmptyStateBox
                  title={t.sections.noDataTitle}
                  desc={t.sections.noDataDesc}
                />
              ) : (
                activeExams.map((exam) => (
                  <div
                    key={exam.id}
                    className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div>
                      <h4 className="font-bold text-sm text-[#0A2342]">
                        {lang === 'bn' ? exam.titleBn || exam.titleEn : exam.titleEn || exam.titleBn}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {exam.date} • {exam.durationMinutes} {lang === 'bn' ? 'মিনিট' : 'mins'} •{' '}
                        {exam.totalMarks} {lang === 'bn' ? 'নম্বর' : 'marks'}
                      </p>
                    </div>
                    <button
                      onClick={() => handleStartExam(exam)}
                      className="px-3 py-1.5 rounded bg-[#0A2342] hover:bg-[#008080] text-white text-xs font-bold shrink-0 transition"
                    >
                      {lang === 'bn' ? 'অংশ নিন' : 'Enter'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Published Results */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-[#0A2342] flex items-center gap-2">
                <Award className="w-5 h-5 text-[#D97706]" />
                <span>{t.sections.recentResults}</span>
              </h3>
              <button
                onClick={() => navigateTo('results')}
                className="text-xs font-bold text-[#008080] hover:underline"
              >
                {lang === 'bn' ? 'লিডারবোর্ড' : 'Leaderboard'}
              </button>
            </div>

            <div className="flex-1 py-4 space-y-3">
              {publishedResults.length === 0 ? (
                <EmptyStateBox
                  title={t.sections.noDataTitle}
                  desc={t.sections.noDataDesc}
                />
              ) : (
                publishedResults.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-sm text-[#0A2342]">{sub.studentName}</p>
                      <p className="text-xs text-slate-500">{sub.examTitle}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-extrabold text-sm text-[#008080]">
                        {sub.finalScore} / {sub.totalMarks}
                      </span>
                      <p className="text-[11px] text-slate-500">{sub.accuracy}%</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// Reusable Clean Empty State Component
function EmptyStateBox({ title, desc }) {
  return (
    <div className="text-center py-8 px-4 rounded-lg border border-dashed border-slate-300 bg-slate-50/60">
      <p className="text-sm font-bold text-slate-700">{title}</p>
      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{desc}</p>
    </div>
  );
}

// ============================================================================
// 2. ABOUT CMF PAGE (Admin-editable institutional profile, zero fake history)
// ============================================================================
function AboutPage({ lang, t, siteSettings, navigateTo }) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b border-slate-200">
          <CmfLogo customLogoUrl={siteSettings.logoUrl} size={96} />
          <div className="text-center sm:text-left">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#008080]">
              {t.session} • {t.estd}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2342] mt-1">
              {t.brandName}
            </h1>
            <p className="text-sm font-bold text-[#D97706] tracking-widest mt-1">{t.slogan}</p>
          </div>
        </div>

        <div className="mt-8 space-y-8">
          <div>
            <h2 className="text-xl font-extrabold text-[#0A2342] mb-2">
              {lang === 'bn' ? 'পরিচিতি' : 'Institutional Introduction'}
            </h2>
            <p className="text-slate-700 leading-relaxed">
              {lang === 'bn' ? siteSettings.aboutIntroBn : siteSettings.aboutIntroEn}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200">
              <h3 className="text-lg font-extrabold text-[#0A2342] mb-2 flex items-center gap-2">
                <Award className="w-5 h-5 text-[#008080]" />
                <span>{lang === 'bn' ? 'আমাদের লক্ষ্য (Mission)' : 'Our Mission'}</span>
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {lang === 'bn' ? siteSettings.missionBn : siteSettings.missionEn}
              </p>
            </div>

            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200">
              <h3 className="text-lg font-extrabold text-[#0A2342] mb-2 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#D97706]" />
                <span>{lang === 'bn' ? 'আমাদের রূপকল্প (Vision)' : 'Our Vision'}</span>
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {lang === 'bn' ? siteSettings.visionBn : siteSettings.visionEn}
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-[#0A2342] mb-2">
              {lang === 'bn' ? 'শিক্ষামূলক উদ্দেশ্যসমূহ' : 'Educational Objectives'}
            </h2>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {lang === 'bn' ? siteSettings.objectivesBn : siteSettings.objectivesEn}
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#0A2342] text-white">
            <h2 className="text-lg font-extrabold text-[#F59E0B] mb-2">
              {lang === 'bn' ? 'শিক্ষণ দর্শন (Learning Philosophy)' : 'Learning Philosophy'}
            </h2>
            <p className="text-slate-200 text-sm leading-relaxed">
              {lang === 'bn' ? siteSettings.philosophyBn : siteSettings.philosophyEn}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => navigateTo('courses')}
              className="px-5 py-2.5 rounded-lg bg-[#008080] text-white font-bold text-sm"
            >
              {t.cta.exploreCourses}
            </button>
            <button
              onClick={() => navigateTo('admissionWar')}
              className="px-5 py-2.5 rounded-lg bg-[#0A2342] text-white font-bold text-sm"
            >
              {t.programTitle}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. COURSES & 7 SUBJECTS PAGE (HSC 2026-2027 Syllabus & Progress Tracking)
// ============================================================================
function CoursesPage({
  lang,
  t,
  chapters,
  materials,
  exams,
  submissions,
  userProfile,
  handleStartExam,
  navigateTo
}) {
  const [selectedSubject, setSelectedSubject] = useState(SUBJECTS[0].id);

  const currentSubjectObj = SUBJECTS.find((s) => s.id === selectedSubject) || SUBJECTS[0];
  const subjectChapters = chapters.filter(
    (c) => c.subject === selectedSubject && c.published !== false
  );
  const subjectMaterials = materials.filter((m) => m.subject === selectedSubject);
  const subjectExams = exams.filter((e) => e.subject === selectedSubject && e.published);

  // Student progress in this subject
  const userSubjectSubs = userProfile
    ? submissions.filter(
        (s) => s.studentUid === userProfile.uid && s.subject === selectedSubject
      )
    : [];
  const completedCount = userSubjectSubs.length;
  const totalAvailable = subjectExams.length;
  const progressPercent =
    totalAvailable > 0 ? Math.min(100, Math.round((completedCount / totalAvailable) * 100)) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#008080]">
          HSC 2026–2027 SYLLABUS ALIGNED
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2342] mt-1">
          {t.nav.courses}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          {lang === 'bn'
            ? '৭টি নির্ধারিত বিষয়ের অধ্যায়ভিত্তিক পাঠ্যক্রম, স্টাডি নোটস এবং মূল্যায়ন পরীক্ষা।'
            : 'Chapter-wise syllabus organization, study resources, and assessment tests across all 7 subjects.'}
        </p>
      </div>

      {/* 7 Subject Selector Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {SUBJECTS.map((sub) => (
          <button
            key={sub.id}
            onClick={() => setSelectedSubject(sub.id)}
            className={`px-4 py-2.5 rounded-lg text-sm font-bold border transition ${
              selectedSubject === sub.id
                ? 'bg-[#0A2342] text-white border-[#0A2342] shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-[#008080]'
            }`}
          >
            {lang === 'bn' ? sub.bn : sub.en}
          </button>
        ))}
      </div>

      {/* Selected Subject Header & Progress Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold px-2.5 py-1 rounded bg-teal-50 text-[#008080] border border-teal-200">
              {currentSubjectObj.code} • {t.session}
            </span>
            <h2 className="text-2xl font-extrabold text-[#0A2342] mt-2">
              {lang === 'bn' ? currentSubjectObj.bn : currentSubjectObj.en}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'bn'
                ? 'এইচএসসি ২০২৬–২০২৭ সিলেবাস অনুযায়ী অধ্যায়ভিত্তিক অনুশীলন ও অনলাইন মূল্যায়ন।'
                : 'Aligned with the HSC 2026–2027 curriculum for structured chapter mastery and online testing.'}
            </p>
          </div>

          {userProfile && (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 min-w-[240px]">
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>{lang === 'bn' ? 'আপনার অগ্রগতি' : 'Your Subject Progress'}</span>
                <span className="text-[#008080]">{progressPercent}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#008080] transition-all"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5">
                {lang === 'bn'
                  ? `সম্পন্ন পরীক্ষা: ${completedCount} / ${totalAvailable}`
                  : `Completed Exams: ${completedCount} / ${totalAvailable}`}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Chapters, Materials & Subject Exams Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chapter-wise Organization */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-extrabold text-[#0A2342] flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#008080]" />
            <span>{lang === 'bn' ? 'অধ্যায়ভিত্তিক পাঠ্যক্রম' : 'Chapter-wise Organization'}</span>
          </h3>

          {subjectChapters.length === 0 ? (
            <EmptyStateBox
              title={t.sections.noDataTitle}
              desc={
                lang === 'bn'
                  ? 'এই বিষয়ের অধ্যায়গুলো অ্যাডমিন প্যানেল থেকে যুক্ত করা হলে এখানে দেখা যাবে।'
                  : 'Chapters for this subject will appear here once published by the administration.'
              }
            />
          ) : (
            subjectChapters.map((chap, idx) => (
              <div
                key={chap.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-extrabold text-[#008080]">
                      {lang === 'bn' ? `অধ্যায় ${idx + 1}` : `Chapter ${idx + 1}`}
                    </span>
                    <h4 className="text-base font-extrabold text-[#0A2342] mt-0.5">
                      {lang === 'bn' ? chap.titleBn || chap.titleEn : chap.titleEn || chap.titleBn}
                    </h4>
                    <p className="text-sm text-slate-600 mt-1.5">
                      {lang === 'bn' ? chap.summaryBn || chap.summaryEn : chap.summaryEn || chap.summaryBn}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Subject Exams & Study Materials Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-[#0A2342] mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#D97706]" />
              <span>{lang === 'bn' ? 'বিষয়ভিত্তিক পরীক্ষাসমূহ' : 'Subject Examinations'}</span>
            </h3>
            {subjectExams.length === 0 ? (
              <p className="text-xs text-slate-500">
                {lang === 'bn' ? 'কোনো পরীক্ষা প্রকাশিত হয়নি।' : 'No exams published for this subject yet.'}
              </p>
            ) : (
              <div className="space-y-2.5">
                {subjectExams.map((ex) => (
                  <div
                    key={ex.id}
                    className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#0A2342]">
                        {lang === 'bn' ? ex.titleBn || ex.titleEn : ex.titleEn || ex.titleBn}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {ex.totalMarks} {lang === 'bn' ? 'নম্বর' : 'marks'} • {ex.durationMinutes}m
                      </p>
                    </div>
                    <button
                      onClick={() => handleStartExam(ex)}
                      className="px-2.5 py-1 rounded bg-[#0A2342] text-white text-xs font-bold"
                    >
                      {lang === 'bn' ? 'শুরু' : 'Start'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-[#0A2342] mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#008080]" />
              <span>{lang === 'bn' ? 'স্টাডি রিসোর্স ও শিট' : 'Study Resources'}</span>
            </h3>
            {subjectMaterials.length === 0 ? (
              <p className="text-xs text-slate-500">
                {lang === 'bn' ? 'কোনো স্টাডি ম্যাটেরিয়াল যুক্ত হয়নি।' : 'No study materials uploaded yet.'}
              </p>
            ) : (
              <div className="space-y-2">
                {subjectMaterials.map((mat) => (
                  <a
                    key={mat.id}
                    href={mat.fileUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="block p-3 rounded-lg bg-slate-50 hover:bg-teal-50 border border-slate-200 text-xs font-bold text-[#0A2342]"
                  >
                    {lang === 'bn' ? mat.titleBn || mat.titleEn : mat.titleEn || mat.titleBn}
                  </a>
                ))}
              </div>
            )}
            <button
              onClick={() => navigateTo('materials')}
              className="mt-3 text-xs font-bold text-[#008080] hover:underline"
            >
              {lang === 'bn' ? 'ডিজিটাল লাইব্রেরি দেখুন →' : 'Open Digital Library →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. CMF ADMISSION WAR 2026–2027 PAGE (7-Subject Schedule & Track Filtering)
// ============================================================================
function AdmissionWarPage({ lang, t, exams, handleStartExam, navigateTo }) {
  const [selectedTrack, setSelectedTrack] = useState('all');

  const weeklySchedule = [
    { dayBn: 'শনিবার', dayEn: 'Saturday', subBn: 'উচ্চতর গণিত ও বাংলা', subEn: 'Higher Mathematics & Bangla', focusBn: 'ক্যালকুলাস, বীজগণিত ও বাংলা ১ম/২য় পত্র', focusEn: 'Calculus, Algebra & Bangla Literature/Grammar' },
    { dayBn: 'রবিবার', dayEn: 'Sunday', subBn: 'পদার্থবিজ্ঞান', subEn: 'Physics', focusBn: 'গাণিতিক সমস্যা ও কনসেপচুয়াল MCQ', focusEn: 'Mathematical Problem Solving & Conceptual MCQs' },
    { dayBn: 'সোমবার', dayEn: 'Monday', subBn: 'রসায়ন', subEn: 'Chemistry', focusBn: 'জৈব রসায়ন, পরিমাণগত রসায়ন ও বিক্রিয়া', focusEn: 'Organic, Quantitative Chemistry & Reactions' },
    { dayBn: 'মঙ্গলবার', dayEn: 'Tuesday', subBn: 'জীববিজ্ঞান', subEn: 'Biology', focusBn: 'উদ্ভিদবিজ্ঞান ও প্রাণিবিজ্ঞান (মেডিকেল ও ভার্সিটি)', focusEn: 'Botany & Zoology (Medical & Varsity Standard)' },
    { dayBn: 'বুধবার', dayEn: 'Wednesday', subBn: 'ইংরেজি', subEn: 'English', focusBn: 'গ্রামার, ভোকাবুলারি ও কম্প্রিহেনশন', focusEn: 'Grammar, Vocabulary & Reading Comprehension' },
    { dayBn: 'বৃহস্পতিবার', dayEn: 'Thursday', subBn: 'তথ্য ও যোগাযোগ প্রযুক্তি (ICT)', subEn: 'ICT', focusBn: 'সংখ্যা পদ্ধতি, ডিজিটাল ডিভাইস, প্রোগ্রামিং ও HTML', focusEn: 'Number Systems, Digital Logic, C Programming & HTML' },
    { dayBn: 'শুক্রবার', dayEn: 'Friday', subBn: 'গ্র্যান্ড অ্যাডমিশন মক টেস্ট (সকল ৭ বিষয়)', subEn: 'Grand Admission Mock Test (All 7 Subjects)', focusBn: 'DU, BUET, Medical ও GST স্ট্যান্ডার্ড পূর্ণাঙ্গ মডেল টেস্ট', focusEn: 'Full-length DU, BUET, Medical & GST Pattern Mock Exam' }
  ];

  const admissionExams = exams.filter((e) => {
    if (!e.published || e.isPractice) return false;
    if (selectedTrack === 'all') return e.category === 'admission' || e.admissionTrack;
    return e.admissionTrack === selectedTrack;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      {/* Official Program Header */}
      <div className="bg-gradient-to-r from-[#0A2342] to-[#0F2C59] text-white rounded-2xl p-8 sm:p-12 shadow-xl border-b-4 border-[#D97706]">
        <span className="px-3 py-1 rounded bg-[#008080] text-white text-xs font-extrabold tracking-wider">
          OFFICIAL ADMISSION PREPARATION PROGRAM
        </span>
        <h1 className="text-3xl sm:text-4xl font-black mt-3 tracking-tight">{t.programTitle}</h1>
        <p className="text-lg font-bold text-[#F59E0B] mt-2">{t.programTagline}</p>
        <p className="text-xs font-extrabold tracking-widest text-teal-300 mt-1">{t.slogan}</p>
        <p className="text-slate-200 text-sm sm:text-base mt-4 max-w-3xl leading-relaxed">
          {lang === 'bn'
            ? 'প্রতিটি ভর্তি পরীক্ষার প্রশ্ন কাঠামো ভিন্ন। তাই CMF Admission War-এ ঢাকা বিশ্ববিদ্যালয় বিজ্ঞান ইউনিট, বুয়েট, মেডিকেল এবং জিএসটি গুচ্ছ পরীক্ষার জন্য আলাদা মানবণ্টন, সময়সীমা, নেগেটিভ মার্কিং এবং লিখিত/MCQ পরীক্ষার ব্যবস্থা রাখা হয়েছে।'
            : 'Because DU Science Unit, BUET, Medical, and GST follow distinct question structures, CMF Admission War provides track-specific mark distributions, durations, negative marking rules, and both MCQ and written assessments.'}
        </p>
      </div>

      {/* Weekly 7-Day Subject Routine */}
      <div>
        <h2 className="text-2xl font-extrabold text-[#0A2342] mb-6 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-[#008080]" />
          <span>
            {lang === 'bn'
              ? 'সাপ্তাহিক ৭ বিষয়ের রুটিন ও গ্র্যান্ড মক টেস্ট'
              : 'Weekly 7-Subject Routine & Grand Mock Schedule'}
          </span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {weeklySchedule.map((item, idx) => (
            <div
              key={idx}
              className={`rounded-xl p-5 border shadow-sm ${
                idx === 6
                  ? 'bg-[#0A2342] text-white border-[#D97706] lg:col-span-2'
                  : 'bg-white text-slate-800 border-slate-200'
              }`}
            >
              <span
                className={`text-xs font-extrabold uppercase px-2.5 py-1 rounded ${
                  idx === 6 ? 'bg-[#D97706] text-white' : 'bg-teal-50 text-[#008080]'
                }`}
              >
                {lang === 'bn' ? item.dayBn : item.dayEn}
              </span>
              <h3
                className={`text-lg font-extrabold mt-3 ${
                  idx === 6 ? 'text-white' : 'text-[#0A2342]'
                }`}
              >
                {lang === 'bn' ? item.subBn : item.subEn}
              </h3>
              <p
                className={`text-xs mt-1.5 leading-relaxed ${
                  idx === 6 ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                {lang === 'bn' ? item.focusBn : item.focusEn}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Track-Specific Admission Examinations (DU, BUET, Medical, GST) */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-[#0A2342]">
              {lang === 'bn'
                ? 'ভর্তি পরীক্ষা ভিত্তিক মক টেস্ট ও চ্যালেঞ্জ'
                : 'Track-Specific Admission Mock Tests'}
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              {lang === 'bn'
                ? 'আপনার লক্ষ্য অনুযায়ী ভর্তি ইউনিট নির্বাচন করুন'
                : 'Filter examinations by target admission unit'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedTrack('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold border ${
                selectedTrack === 'all'
                  ? 'bg-[#0A2342] text-white border-[#0A2342]'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {lang === 'bn' ? 'সকল ট্র্যাক' : 'All Tracks'}
            </button>
            {ADMISSION_TRACKS.map((tr) => (
              <button
                key={tr.id}
                onClick={() => setSelectedTrack(tr.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold border ${
                  selectedTrack === tr.id
                    ? 'bg-[#008080] text-white border-[#008080]'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {lang === 'bn' ? tr.bn : tr.en}
              </button>
            ))}
          </div>
        </div>

        {admissionExams.length === 0 ? (
          <EmptyStateBox
            title={t.sections.noDataTitle}
            desc={
              lang === 'bn'
                ? 'নির্বাচিত ভর্তি ইউনিটের জন্য অ্যাডমিন প্যানেল থেকে পরীক্ষা প্রকাশিত হলে এখানে দেখা যাবে।'
                : 'Admission exams for this track will appear once created and published in the Admin Dashboard.'
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {admissionExams.map((exam) => (
              <ExamCard
                key={exam.id}
                exam={exam}
                lang={lang}
                t={t}
                onStart={() => handleStartExam(exam)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Quick Links to Question Archives & Leaderboards */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-extrabold text-[#0A2342]">
            {lang === 'bn'
              ? 'প্রশ্ন ব্যাংক আর্কাইভ, উত্তরপত্র এবং মেধাতালিকা'
              : 'Question Archives, Answer Keys & Leaderboards'}
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            {lang === 'bn'
              ? 'সম্পন্ন পরীক্ষার বিস্তারিত সমাধান এবং র‍্যাংকিং দেখুন'
              : 'Access detailed solutions and official rankings for published tests'}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => navigateTo('materials')}
            className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-[#0A2342] hover:bg-slate-50"
          >
            {t.nav.materials}
          </button>
          <button
            onClick={() => navigateTo('results')}
            className="px-4 py-2 rounded-lg bg-[#0A2342] text-white text-xs font-bold hover:bg-[#008080]"
          >
            {t.nav.results}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. ONLINE EXAMINATIONS LIST PAGE & FULL EXAM TAKING ROOM
// ============================================================================
function ExamsListPage({ lang, t, exams, submissions, userProfile, handleStartExam }) {
  const [filterSubject, setFilterSubject] = useState('all');
  const [filterType, setFilterType] = useState('all');

  const liveExams = exams.filter((e) => {
    if (!e.published || e.isPractice) return false;
    if (filterSubject !== 'all' && e.subject !== filterSubject) return false;
    if (filterType !== 'all' && e.examType !== filterType) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#008080]">
            CMF ONLINE EXAMINATION SYSTEM
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2342] mt-1">
            {t.nav.exams}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {lang === 'bn'
              ? 'MCQ এবং লিখিত (Written) অনলাইন পরীক্ষায় অংশগ্রহণ করুন।'
              : 'Participate in timed MCQ and Written online examinations.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700"
          >
            <option value="all">{lang === 'bn' ? 'সকল বিষয়' : 'All 7 Subjects'}</option>
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {lang === 'bn' ? s.bn : s.en}
              </option>
            ))}
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700"
          >
            <option value="all">{lang === 'bn' ? 'সকল ধরন' : 'All Formats'}</option>
            <option value="mcq">MCQ Only</option>
            <option value="written">{lang === 'bn' ? 'লিখিত (Written)' : 'Written Only'}</option>
            <option value="mixed">{lang === 'bn' ? 'MCQ + লিখিত' : 'Combined (MCQ + Written)'}</option>
          </select>
        </div>
      </div>

      {liveExams.length === 0 ? (
        <EmptyStateBox
          title={t.sections.noDataTitle}
          desc={
            lang === 'bn'
              ? 'বর্তমানে কোনো সক্রিয় অনলাইন পরীক্ষা নেই। অ্যাডমিন নতুন পরীক্ষা প্রকাশ করলে এখানে দেখা যাবে।'
              : 'There are currently no active examinations published. Check back soon or explore Practice Tests.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {liveExams.map((exam) => {
            const submitted =
              userProfile &&
              submissions.some((s) => s.examId === exam.id && s.studentUid === userProfile.uid);
            return (
              <ExamCard
                key={exam.id}
                exam={exam}
                lang={lang}
                t={t}
                submitted={submitted}
                onStart={() => handleStartExam(exam)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function ExamCard({ exam, lang, t, submitted = false, onStart }) {
  const subObj = SUBJECTS.find((s) => s.id === exam.subject);
  const trackObj = ADMISSION_TRACKS.find((tr) => tr.id === exam.admissionTrack);

  return (
    <div className="bg-white rounded-xl border border-slate-200 hover:border-[#008080] p-6 shadow-sm flex flex-col justify-between transition">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold px-2.5 py-1 rounded bg-teal-50 text-[#008080]">
            {subObj ? (lang === 'bn' ? subObj.bn : subObj.en) : exam.subject}
          </span>
          <span className="text-xs font-bold px-2.5 py-1 rounded bg-slate-100 text-slate-700 uppercase">
            {exam.examType || 'MCQ'}
          </span>
        </div>

        <h3 className="text-lg font-extrabold text-[#0A2342]">
          {lang === 'bn' ? exam.titleBn || exam.titleEn : exam.titleEn || exam.titleBn}
        </h3>

        {trackObj && (
          <p className="text-xs font-bold text-[#D97706] mt-1">
            {lang === 'bn' ? trackObj.bn : trackObj.en}
          </p>
        )}

        <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
          <div>
            <span className="text-slate-400 block">{t.exam.totalMarks}</span>
            <span className="font-bold text-slate-800">{exam.totalMarks}</span>
          </div>
          <div>
            <span className="text-slate-400 block">{t.exam.duration}</span>
            <span className="font-bold text-slate-800">
              {exam.durationMinutes} {lang === 'bn' ? 'মিনিট' : 'mins'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">{t.exam.negativeMark}</span>
            <span className="font-bold text-red-700">
              {exam.negativeMarking ? `-${exam.negativeMarkValue || 0.25}` : '0'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">{lang === 'bn' ? 'তারিখ' : 'Date'}</span>
            <span className="font-bold text-slate-800">{exam.date || 'Open'}</span>
          </div>
        </div>
      </div>

      <div className="mt-6">
        {submitted ? (
          <div className="w-full py-2.5 px-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold text-center flex items-center justify-center gap-1.5">
            <CheckCircle className="w-4 h-4" />
            <span>{lang === 'bn' ? 'ইতিমধ্যে জমা দেওয়া হয়েছে' : 'Already Submitted'}</span>
          </div>
        ) : (
          <button
            onClick={onStart}
            className="w-full py-2.5 px-4 rounded-lg bg-[#0A2342] hover:bg-[#008080] text-white font-bold text-sm transition flex items-center justify-center gap-2"
          >
            <span>{t.cta.startExam}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// FULL SECURE EXAM TAKING INTERFACE (Timer, Palette, MCQ & Written, Auto-Submit)
// ============================================================================
function ExamTakingRoom({ lang, t, session, userProfile, showToast, onFinish }) {
  const { exam, questions, startedAt } = session;
  const [hasStarted, setHasStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: selectedOptionIndex(es) or writtenText }
  const [writtenFiles, setWrittenFiles] = useState({}); // { questionId: base64/url }
  const [markedReview, setMarkedReview] = useState({});
  const [secondsLeft, setSecondsLeft] = useState((exam.durationMinutes || 30) * 60);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittedRef = useRef(false);

  // Countdown Timer & Auto-Submit on Expiration
  useEffect(() => {
    if (!hasStarted || submittedRef.current) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinalSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [hasStarted]);

  // Handle MCQ Option Selection (Single or Multi-select)
  const handleSelectOption = (q, originalIdx) => {
    if (q.multiSelect) {
      const currentArr = Array.isArray(answers[q.id]) ? answers[q.id] : [];
      const exists = currentArr.includes(originalIdx);
      const updated = exists
        ? currentArr.filter((i) => i !== originalIdx)
        : [...currentArr, originalIdx];
      setAnswers((prev) => ({ ...prev, [q.id]: updated }));
    } else {
      setAnswers((prev) => ({ ...prev, [q.id]: originalIdx }));
    }
  };

  // Handle Written Answer Image/PDF File Conversion (Validated size <= 700KB for Firestore safety)
  const handleWrittenFileUpload = (qId, file) => {
    if (!file) return;
    if (file.size > 750 * 1024) {
      showToast(
        lang === 'bn'
          ? 'ফাইলের আকার ৭৫০ KB-এর কম হতে হবে। অনুগ্রহ করে সংকুচিত ছবি বা PDF দিন।'
          : 'File size must be under 750KB. Please upload a compressed image or PDF.',
        'error'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setWrittenFiles((prev) => ({ ...prev, [qId]: reader.result }));
      showToast(
        lang === 'bn' ? 'উত্তরপত্র সংযুক্ত হয়েছে।' : 'Answer sheet attached successfully.',
        'success'
      );
    };
    reader.readAsDataURL(file);
  };

  // Evaluate MCQ & Submit to Firestore
  const handleFinalSubmit = async (autoTriggered = false) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);

    try {
      let correctCount = 0;
      let incorrectCount = 0;
      let unansweredCount = 0;
      let mcqScore = 0;
      let negativeTotal = 0;
      let hasWrittenQuestions = false;

      questions.forEach((q) => {
        const qMarks = Number(q.marks ?? exam.marksPerQuestion ?? 1);
        const negVal = exam.negativeMarking ? Number(exam.negativeMarkValue ?? 0.25) : 0;

        if (q.type === 'mcq') {
          const userAns = answers[q.id];
          const isEmpty =
            userAns === undefined ||
            userAns === null ||
            (Array.isArray(userAns) && userAns.length === 0);

          if (isEmpty) {
            unansweredCount++;
          } else if (q.multiSelect && Array.isArray(q.correctIndices)) {
            const sortedUser = [...userAns].sort().join(',');
            const sortedCorrect = [...q.correctIndices].sort().join(',');
            if (sortedUser === sortedCorrect) {
              correctCount++;
              mcqScore += qMarks;
            } else {
              incorrectCount++;
              negativeTotal += negVal;
            }
          } else {
            if (Number(userAns) === Number(q.correctIndex)) {
              correctCount++;
              mcqScore += qMarks;
            } else {
              incorrectCount++;
              negativeTotal += negVal;
            }
          }
        } else {
          hasWrittenQuestions = true;
        }
      });

      const netMcqScore = Math.max(0, Number((mcqScore - negativeTotal).toFixed(2)));
      const attempted = correctCount + incorrectCount;
      const accuracy = attempted > 0 ? Math.round((correctCount / attempted) * 100) : 0;
      const timeTakenSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

      const submissionPayload = {
        examId: exam.id,
        examTitle: lang === 'bn' ? exam.titleBn || exam.titleEn : exam.titleEn || exam.titleBn,
        subject: exam.subject,
        admissionTrack: exam.admissionTrack || 'general',
        studentUid: userProfile.uid,
        studentName: userProfile.fullName,
        studentCode: userProfile.studentCode || '',
        answers,
        writtenFiles,
        correctCount,
        incorrectCount,
        unansweredCount,
        negativeMarks: Number(negativeTotal.toFixed(2)),
        mcqScore: netMcqScore,
        writtenScore: 0,
        finalScore: netMcqScore,
        totalMarks: Number(exam.totalMarks || questions.length),
        accuracy,
        timeTakenSeconds,
        hasWritten: hasWrittenQuestions,
        writtenStatus: hasWrittenQuestions ? 'pending_review' : 'not_applicable',
        examinerFeedback: '',
        resultPublished:
          !hasWrittenQuestions && exam.resultMode !== 'scheduled',
        submittedAt: new Date().toISOString()
      };

      await addDoc(getPublicCol('submissions'), submissionPayload);

      showToast(
        autoTriggered
          ? lang === 'bn'
            ? 'সময় শেষ! আপনার পরীক্ষা স্বয়ংক্রিয়ভাবে জমা হয়েছে।'
            : 'Time expired! Your examination was submitted automatically.'
          : lang === 'bn'
          ? 'আপনার পরীক্ষা সফলভাবে জমা হয়েছে!'
          : 'Examination submitted successfully!',
        'success'
      );
      onFinish();
    } catch (err) {
      submittedRef.current = false;
      setSubmitting(false);
      showToast(err.message, 'error');
    }
  };

  // Pre-exam Instructions Screen (Does NOT expose answers)
  if (!hasStarted) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-lg">
          <div className="border-b border-slate-200 pb-5 mb-6">
            <span className="text-xs font-extrabold uppercase text-[#008080]">
              {t.exam.instructions}
            </span>
            <h1 className="text-2xl font-extrabold text-[#0A2342] mt-1">
              {lang === 'bn' ? exam.titleBn || exam.titleEn : exam.titleEn || exam.titleBn}
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'প্রশ্ন সংখ্যা' : 'Questions'}</p>
              <p className="text-lg font-extrabold text-[#0A2342]">{questions.length}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{t.exam.totalMarks}</p>
              <p className="text-lg font-extrabold text-[#0A2342]">{exam.totalMarks}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{t.exam.duration}</p>
              <p className="text-lg font-extrabold text-[#008080]">
                {exam.durationMinutes} {lang === 'bn' ? 'মিনিট' : 'mins'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{t.exam.negativeMark}</p>
              <p className="text-lg font-extrabold text-red-700">
                {exam.negativeMarking ? `-${exam.negativeMarkValue || 0.25}` : '0'}
              </p>
            </div>
          </div>

          <div className="space-y-3 text-sm text-slate-700 mb-8">
            <p className="font-bold text-[#0A2342]">
              {lang === 'bn' ? 'গুরুত্বপূর্ণ নিয়মাবলি:' : 'Important Examination Rules:'}
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                {lang === 'bn'
                  ? 'পরীক্ষা শুরু হওয়ার পর নির্ধারিত সময় গণনা শুরু হবে এবং সময় শেষ হলে উত্তর স্বয়ংক্রিয়ভাবে জমা হয়ে যাবে।'
                  : 'Once started, the countdown timer cannot be paused and will auto-submit upon expiration.'}
              </li>
              <li>
                {lang === 'bn'
                  ? 'জমা দেওয়ার আগে আপনি যেকোনো প্রশ্নে গিয়ে উত্তর পরিবর্তন বা রিভিউয়ের জন্য চিহ্নিত করতে পারবেন।'
                  : 'You can freely navigate between questions, modify answers, or mark questions for review before final submission.'}
              </li>
              <li>
                {lang === 'bn'
                  ? 'একবার পরীক্ষা জমা দিলে পুনরায় অংশগ্রহণ করা যাবে না।'
                  : 'Duplicate submissions are strictly prohibited once submitted.'}
              </li>
              {exam.instructionsBn || exam.instructionsEn ? (
                <li className="font-semibold text-[#0A2342]">
                  {lang === 'bn'
                    ? exam.instructionsBn || exam.instructionsEn
                    : exam.instructionsEn || exam.instructionsBn}
                </li>
              ) : null}
            </ul>
          </div>

          <div className="flex items-center justify-between gap-4">
            <button
              onClick={onFinish}
              className="px-5 py-3 rounded-lg border border-slate-300 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              {lang === 'bn' ? 'ফিরে যান' : 'Cancel'}
            </button>
            <button
              onClick={() => setHasStarted(true)}
              className="px-8 py-3 rounded-lg bg-[#008080] hover:bg-[#0D9488] text-white font-bold text-sm shadow-lg"
            >
              {t.cta.startExam}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const isDangerTime = secondsLeft < 60;

  return (
    <div className="min-h-screen bg-slate-100 pb-16">
      {/* Sticky Exam Top Header */}
      <div className="bg-[#0A2342] text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="truncate">
            <h1 className="font-extrabold text-sm sm:text-base truncate">
              {lang === 'bn' ? exam.titleBn || exam.titleEn : exam.titleEn || exam.titleBn}
            </h1>
            <p className="text-[11px] text-teal-300">
              {userProfile.fullName} ({userProfile.studentCode})
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div
              className={`px-3.5 py-1.5 rounded-lg font-mono font-extrabold text-sm sm:text-base flex items-center gap-2 ${
                isDangerTime ? 'bg-red-600 text-white animate-pulse' : 'bg-white/10 text-[#F59E0B]'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatSeconds(secondsLeft)}</span>
            </div>

            <button
              onClick={() => setShowSubmitModal(true)}
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-[#008080] hover:bg-[#0D9488] text-white font-bold text-xs sm:text-sm"
            >
              {t.cta.submitExam}
            </button>
          </div>
        </div>
      </div>

      {/* Main Question & Palette Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Question Viewport */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col justify-between min-h-[420px]">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <span className="text-xs font-extrabold uppercase px-3 py-1 rounded bg-[#0A2342] text-white">
                {lang === 'bn'
                  ? `প্রশ্ন ${currentIdx + 1} / ${questions.length}`
                  : `Question ${currentIdx + 1} of ${questions.length}`}
              </span>
              <span className="text-xs font-bold text-slate-500">
                {lang === 'bn' ? 'নম্বর:' : 'Marks:'}{' '}
                {currentQuestion.marks ?? exam.marksPerQuestion ?? 1}
              </span>
            </div>

            {/* Question Stem */}
            <div className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed whitespace-pre-line mb-6">
              {lang === 'bn'
                ? currentQuestion.questionBn || currentQuestion.questionEn
                : currentQuestion.questionEn || currentQuestion.questionBn}
            </div>

            {currentQuestion.imageUrl && (
              <img
                src={currentQuestion.imageUrl}
                alt="Question Diagram"
                className="max-h-64 rounded-lg border border-slate-200 mb-6 object-contain"
              />
            )}

            {/* MCQ Options */}
            {currentQuestion.type === 'mcq' && Array.isArray(currentQuestion.displayOptions) && (
              <div className="space-y-3">
                {currentQuestion.multiSelect && (
                  <p className="text-xs font-bold text-[#008080]">
                    {lang === 'bn'
                      ? '* একাধিক সঠিক উত্তর নির্বাচন করা যাবে'
                      : '* Multiple correct answers may apply'}
                  </p>
                )}
                {currentQuestion.displayOptions.map((optObj, optIdx) => {
                  const ans = answers[currentQuestion.id];
                  const isSelected = currentQuestion.multiSelect
                    ? Array.isArray(ans) && ans.includes(optObj.originalIndex)
                    : ans === optObj.originalIndex;

                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelectOption(currentQuestion, optObj.originalIndex)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition flex items-center gap-3 ${
                        isSelected
                          ? 'border-[#008080] bg-teal-50/70 text-[#0A2342] font-bold'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                          isSelected
                            ? 'bg-[#008080] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{optObj.text}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Written / Numerical / Mathematical Answer Area */}
            {currentQuestion.type !== 'mcq' && (
              <div className="space-y-4">
                <label className="block text-xs font-bold text-slate-700">
                  {t.exam.writtenText}
                </label>
                <textarea
                  rows={5}
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: e.target.value }))
                  }
                  placeholder={
                    lang === 'bn'
                      ? 'এখানে সমাধান বা উত্তর লিখুন...'
                      : 'Type your mathematical steps or written response...'
                  }
                  className="w-full p-3.5 rounded-xl border border-slate-300 focus:border-[#008080] focus:outline-none text-sm"
                />

                <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300">
                  <label className="block text-xs font-bold text-[#0A2342] mb-2">
                    {t.exam.writtenUpload}
                  </label>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) =>
                      handleWrittenFileUpload(currentQuestion.id, e.target.files?.[0])
                    }
                    className="text-xs text-slate-600"
                  />
                  {writtenFiles[currentQuestion.id] && (
                    <p className="text-xs font-bold text-emerald-700 mt-2 flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      <span>
                        {lang === 'bn' ? 'ফাইল সংযুক্ত করা হয়েছে' : 'Answer sheet file attached'}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Controls */}
          <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                onClick={() =>
                  setMarkedReview((prev) => ({
                    ...prev,
                    [currentQuestion.id]: !prev[currentQuestion.id]
                  }))
                }
                className={`px-3.5 py-2 rounded-lg text-xs font-bold border flex items-center gap-1.5 ${
                  markedReview[currentQuestion.id]
                    ? 'bg-amber-100 border-amber-400 text-amber-900'
                    : 'bg-white border-slate-300 text-slate-700'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{t.exam.markReviewBtn}</span>
              </button>

              <button
                onClick={() => {
                  const updated = { ...answers };
                  delete updated[currentQuestion.id];
                  setAnswers(updated);
                }}
                className="px-3.5 py-2 rounded-lg text-xs font-bold border border-slate-200 text-slate-500 hover:text-red-600"
              >
                {t.exam.clearResponse}
              </button>
            </div>

            <div className="flex gap-2">
              <button
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 disabled:opacity-40 flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{t.exam.prev}</span>
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="px-5 py-2 rounded-lg bg-[#0A2342] text-white text-xs font-bold flex items-center gap-1"
                >
                  <span>{t.exam.next}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => setShowSubmitModal(true)}
                  className="px-5 py-2 rounded-lg bg-[#008080] text-white text-xs font-bold"
                >
                  {t.cta.submitExam}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Navigator Palette */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-fit">
          <h3 className="font-extrabold text-sm text-[#0A2342] mb-4">{t.exam.questionPalette}</h3>

          <div className="grid grid-cols-5 gap-2 mb-6">
            {questions.map((q, idx) => {
              const ans = answers[q.id];
              const isAnswered =
                ans !== undefined &&
                ans !== null &&
                ans !== '' &&
                (!Array.isArray(ans) || ans.length > 0);
              const isMarked = !!markedReview[q.id];
              const isCurrent = idx === currentIdx;

              let btnStyle = 'bg-slate-100 text-slate-700 border-slate-200';
              if (isMarked) btnStyle = 'bg-amber-400 text-slate-950 border-amber-500';
              else if (isAnswered) btnStyle = 'bg-[#008080] text-white border-[#008080]';

              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-10 rounded-lg font-bold text-xs border transition ${btnStyle} ${
                    isCurrent ? 'ring-2 ring-[#0A2342] ring-offset-1' : ''
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="space-y-2 text-xs text-slate-600 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-[#008080] inline-block" />
              <span>{t.exam.answered}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-amber-400 inline-block" />
              <span>{t.exam.markedReview}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded bg-slate-200 inline-block" />
              <span>{t.exam.unanswered}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Confirmation Modal (No browser confirm()) */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-lg font-extrabold text-[#0A2342]">{t.exam.confirmSubmitTitle}</h3>
            <p className="text-sm text-slate-600 mt-2">{t.exam.confirmSubmitDesc}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700"
              >
                {lang === 'bn' ? 'বাতিল করুন' : 'Continue Exam'}
              </button>
              <button
                onClick={() => {
                  setShowSubmitModal(false);
                  handleFinalSubmit(false);
                }}
                className="px-5 py-2 rounded-lg bg-[#008080] text-white text-xs font-bold"
              >
                {t.cta.submitExam}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. PRACTICE TESTS PAGE (Self-paced with instant explanations after submit)
// ============================================================================
function PracticePage({ lang, t, exams, questions, showToast }) {
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [activePractice, setActivePractice] = useState(null);
  const [practiceAnswers, setPracticeAnswers] = useState({});
  const [practiceCompleted, setPracticeCompleted] = useState(false);

  const practiceExams = exams.filter((e) => {
    if (!e.published || !e.isPractice) return false;
    if (selectedSubject !== 'all' && e.subject !== selectedSubject) return false;
    return true;
  });

  const startPractice = (ex) => {
    const qList = questions.filter((q) => q.examId === ex.id && q.type === 'mcq');
    if (qList.length === 0) {
      showToast(
        lang === 'bn' ? 'এই প্র্যাকটিস টেস্টে প্রশ্ন যুক্ত হয়নি।' : 'No questions available in this practice set.',
        'warning'
      );
      return;
    }
    setActivePractice({ exam: ex, questions: qList });
    setPracticeAnswers({});
    setPracticeCompleted(false);
  };

  if (activePractice) {
    const { exam, questions: qList } = activePractice;
    let score = 0;
    if (practiceCompleted) {
      qList.forEach((q) => {
        if (Number(practiceAnswers[q.id]) === Number(q.correctIndex)) score++;
      });
    }

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
            <div>
              <span className="text-xs font-extrabold text-[#008080] uppercase">PRACTICE MODE</span>
              <h2 className="text-xl font-extrabold text-[#0A2342]">
                {lang === 'bn' ? exam.titleBn || exam.titleEn : exam.titleEn || exam.titleBn}
              </h2>
            </div>
            <button
              onClick={() => setActivePractice(null)}
              className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-bold"
            >
              {lang === 'bn' ? 'তালিকায় ফিরুন' : 'Back to List'}
            </button>
          </div>

          {practiceCompleted && (
            <div className="mb-6 p-5 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-between">
              <div>
                <p className="text-sm font-extrabold text-[#0A2342]">
                  {lang === 'bn' ? 'প্র্যাকটিস ফলাফল:' : 'Practice Score:'} {score} / {qList.length}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {lang === 'bn'
                    ? 'নিচে প্রতিটি প্রশ্নের সঠিক উত্তর ও ব্যাখ্যা দেওয়া হলো।'
                    : 'Review correct answers and explanations below.'}
                </p>
              </div>
              <button
                onClick={() => {
                  setPracticeAnswers({});
                  setPracticeCompleted(false);
                }}
                className="px-4 py-2 rounded-lg bg-[#0A2342] text-white text-xs font-bold"
              >
                {lang === 'bn' ? 'আবার অনুশীলন করুন' : 'Retry'}
              </button>
            </div>
          )}

          <div className="space-y-6">
            {qList.map((q, idx) => (
              <div key={q.id} className="p-5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="font-bold text-sm text-[#0A2342] mb-3">
                  {idx + 1}. {lang === 'bn' ? q.questionBn || q.questionEn : q.questionEn || q.questionBn}
                </p>
                <div className="space-y-2">
                  {(q.options || []).map((opt, oIdx) => {
                    const chosen = Number(practiceAnswers[q.id]) === oIdx;
                    const isRight = Number(q.correctIndex) === oIdx;

                    let style = 'bg-white border-slate-200';
                    if (practiceCompleted) {
                      if (isRight) style = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
                      else if (chosen && !isRight) style = 'bg-red-50 border-red-400 text-red-900';
                    } else if (chosen) {
                      style = 'bg-teal-50 border-[#008080] font-bold';
                    }

                    return (
                      <button
                        key={oIdx}
                        disabled={practiceCompleted}
                        onClick={() => setPracticeAnswers((p) => ({ ...p, [q.id]: oIdx }))}
                        className={`w-full text-left p-3 rounded-lg border text-xs sm:text-sm ${style}`}
                      >
                        {String.fromCharCode(65 + oIdx)}. {opt}
                      </button>
                    );
                  })}
                </div>

                {practiceCompleted && (q.explanationBn || q.explanationEn) && (
                  <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-slate-800">
                    <span className="font-bold text-amber-900">
                      {lang === 'bn' ? 'ব্যাখ্যা: ' : 'Explanation: '}
                    </span>
                    {lang === 'bn'
                      ? q.explanationBn || q.explanationEn
                      : q.explanationEn || q.explanationBn}
                  </div>
                )}
              </div>
            ))}
          </div>

          {!practiceCompleted && (
            <div className="mt-8 flex justify-end">
              <button
                onClick={() => setPracticeCompleted(true)}
                className="px-6 py-3 rounded-lg bg-[#008080] text-white font-bold text-sm"
              >
                {lang === 'bn' ? 'উত্তর যাচাই ও ব্যাখ্যা দেখুন' : 'Check Answers & Explanations'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-extrabold uppercase text-[#008080]">SELF-PACED PRACTICE</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2342] mt-1">
            {t.nav.practice}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {lang === 'bn'
              ? 'তাৎক্ষণিক সমাধান ও ব্যাখ্যাসহ বিষয়ভিত্তিক অনুশীলন পরীক্ষা।'
              : 'Self-paced subject practice sets with instant answer keys and detailed explanations.'}
          </p>
        </div>

        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold"
        >
          <option value="all">{lang === 'bn' ? 'সকল বিষয়' : 'All Subjects'}</option>
          {SUBJECTS.map((s) => (
            <option key={s.id} value={s.id}>
              {lang === 'bn' ? s.bn : s.en}
            </option>
          ))}
        </select>
      </div>

      {practiceExams.length === 0 ? (
        <EmptyStateBox
          title={t.sections.noDataTitle}
          desc={
            lang === 'bn'
              ? 'অ্যাডমিন প্যানেল থেকে প্র্যাকটিস টেস্ট যুক্ত হলে এখানে দেখা যাবে।'
              : 'Practice tests will appear here once published by the administration.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {practiceExams.map((ex) => (
            <div
              key={ex.id}
              className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-bold px-2.5 py-1 rounded bg-teal-50 text-[#008080]">
                  {SUBJECTS.find((s) => s.id === ex.subject)?.[lang === 'bn' ? 'bn' : 'en'] || ex.subject}
                </span>
                <h3 className="text-lg font-extrabold text-[#0A2342] mt-3">
                  {lang === 'bn' ? ex.titleBn || ex.titleEn : ex.titleEn || ex.titleBn}
                </h3>
              </div>
              <button
                onClick={() => startPractice(ex)}
                className="mt-6 w-full py-2.5 rounded-lg bg-[#0A2342] hover:bg-[#008080] text-white font-bold text-sm transition"
              >
                {lang === 'bn' ? 'প্র্যাকটিস শুরু করুন' : 'Start Practice'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 7. RESULTS & LEADERBOARD PAGE (Configurable Tie-Breaking & Privacy Safe)
// ============================================================================
function ResultsLeaderboardPage({ lang, t, exams, submissions }) {
  const [selectedExamId, setSelectedExamId] = useState('all');
  const [tieRule, setTieRule] = useState('score_neg_time'); // Configurable tie-breaking rule

  const publishedSubs = submissions.filter((s) => {
    if (!s.resultPublished) return false;
    if (selectedExamId !== 'all' && s.examId !== selectedExamId) return false;
    return true;
  });

  // Sort & Calculate Tied Ranks
  const rankedList = useMemo(() => {
    const sorted = [...publishedSubs].sort((a, b) => {
      if (b.finalScore !== a.finalScore) return b.finalScore - a.finalScore;
      if (tieRule === 'score_neg_time') {
        if ((a.negativeMarks || 0) !== (b.negativeMarks || 0)) {
          return (a.negativeMarks || 0) - (b.negativeMarks || 0);
        }
        return (a.timeTakenSeconds || 999999) - (b.timeTakenSeconds || 999999);
      }
      if (tieRule === 'score_accuracy') {
        return (b.accuracy || 0) - (a.accuracy || 0);
      }
      return 0;
    });

    let currentRank = 1;
    return sorted.map((item, idx) => {
      if (idx > 0) {
        const prev = sorted[idx - 1];
        const isExactTie =
          prev.finalScore === item.finalScore &&
          (tieRule === 'score_only' ||
            (tieRule === 'score_accuracy' && prev.accuracy === item.accuracy) ||
            (tieRule === 'score_neg_time' &&
              prev.negativeMarks === item.negativeMarks &&
              prev.timeTakenSeconds === item.timeTakenSeconds));
        if (!isExactTie) {
          currentRank = idx + 1;
        }
      }
      return { ...item, rank: currentRank };
    });
  }, [publishedSubs, tieRule]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-extrabold uppercase text-[#008080]">
            OFFICIAL MERIT LIST & ANALYTICS
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2342] mt-1">
            {t.nav.results}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {lang === 'bn'
              ? 'প্রকাশিত পরীক্ষার ফলাফল, নির্ভুলতা এবং মেধাতালিকা (ব্যক্তিগত তথ্য সুরক্ষিত)।'
              : 'Official published examination results, accuracy metrics, and merit rankings.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold"
          >
            <option value="all">{lang === 'bn' ? 'সকল প্রকাশিত পরীক্ষা' : 'All Published Exams'}</option>
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {lang === 'bn' ? ex.titleBn || ex.titleEn : ex.titleEn || ex.titleBn}
              </option>
            ))}
          </select>

          <select
            value={tieRule}
            onChange={(e) => setTieRule(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold"
            title="Tie-Breaking Rule"
          >
            <option value="score_neg_time">
              {lang === 'bn'
                ? 'টাই-ব্রেক: স্কোর → কম নেগেটিভ → কম সময়'
                : 'Tie-Break: Score → Fewer Negatives → Faster Time'}
            </option>
            <option value="score_accuracy">
              {lang === 'bn' ? 'টাই-ব্রেক: স্কোর → নির্ভুলতা %' : 'Tie-Break: Score → Accuracy %'}
            </option>
            <option value="score_only">
              {lang === 'bn' ? 'টাই-ব্রেক: সমান স্কোরে যৌথ র‍্যাংক' : 'Tie-Break: Equal Score Shares Rank'}
            </option>
          </select>
        </div>
      </div>

      {rankedList.length === 0 ? (
        <EmptyStateBox
          title={t.sections.noDataTitle}
          desc={
            lang === 'bn'
              ? 'এখনও কোনো ফলাফল প্রকাশিত হয়নি। পরীক্ষা সম্পন্ন ও ফলাফল প্রকাশিত হলে মেধাতালিকা এখানে প্রদর্শিত হবে।'
              : 'No results have been published yet. Rankings will populate automatically once exams are evaluated and published.'
          }
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0A2342] text-white text-xs uppercase">
                <th className="py-3.5 px-4">{lang === 'bn' ? 'র‍্যাংক' : 'Rank'}</th>
                <th className="py-3.5 px-4">{lang === 'bn' ? 'শিক্ষার্থীর নাম' : 'Student Name'}</th>
                <th className="py-3.5 px-4">{lang === 'bn' ? 'আইডি' : 'Student ID'}</th>
                <th className="py-3.5 px-4">{lang === 'bn' ? 'পরীক্ষা' : 'Examination'}</th>
                <th className="py-3.5 px-4 text-center">{lang === 'bn' ? 'সঠিক / ভুল' : 'Correct / Wrong'}</th>
                <th className="py-3.5 px-4 text-center">{lang === 'bn' ? 'নেগেটিভ' : 'Negative'}</th>
                <th className="py-3.5 px-4 text-center">{lang === 'bn' ? 'নির্ভুলতা' : 'Accuracy'}</th>
                <th className="py-3.5 px-4 text-center">{lang === 'bn' ? 'সময়' : 'Time'}</th>
                <th className="py-3.5 px-4 text-right">{lang === 'bn' ? 'প্রাপ্ত নম্বর' : 'Final Score'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {rankedList.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-extrabold text-[#0A2342]">
                    #{row.rank}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{row.studentName}</td>
                  <td className="py-3.5 px-4 text-xs font-mono text-slate-600">{row.studentCode}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-700">{row.examTitle}</td>
                  <td className="py-3.5 px-4 text-center text-xs">
                    <span className="text-emerald-700 font-bold">{row.correctCount}</span> /{' '}
                    <span className="text-red-600 font-bold">{row.incorrectCount}</span>
                  </td>
                  <td className="py-3.5 px-4 text-center text-xs text-red-600 font-semibold">
                    -{row.negativeMarks || 0}
                  </td>
                  <td className="py-3.5 px-4 text-center text-xs font-bold text-[#008080]">
                    {row.accuracy}%
                  </td>
                  <td className="py-3.5 px-4 text-center text-xs text-slate-600">
                    {formatSeconds(row.timeTakenSeconds || 0)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-extrabold text-[#0A2342]">
                    {row.finalScore} / {row.totalMarks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 8. STUDY MATERIALS DIGITAL LIBRARY PAGE
// ============================================================================
function StudyMaterialsPage({ lang, t, materials }) {
  const [filterSubject, setFilterSubject] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');

  const filtered = materials.filter((m) => {
    if (filterSubject !== 'all' && m.subject !== filterSubject) return false;
    if (filterCategory !== 'all' && m.category !== filterCategory) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-extrabold uppercase text-[#008080]">DIGITAL LIBRARY</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2342] mt-1">
            {t.nav.materials}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {lang === 'bn'
              ? 'অধ্যায়ভিত্তিক লেকচার নোট, ফর্মুলা শিট, প্র্যাকটিস শিট এবং উত্তরপত্র।'
              : 'Chapter-wise lecture notes, formula sheets, practice sheets, and detailed solution PDFs.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold"
          >
            <option value="all">{lang === 'bn' ? 'সকল বিষয়' : 'All Subjects'}</option>
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {lang === 'bn' ? s.bn : s.en}
              </option>
            ))}
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold"
          >
            <option value="all">{lang === 'bn' ? 'সকল ক্যাটাগরি' : 'All Resource Types'}</option>
            <option value="notes">{lang === 'bn' ? 'লেকচার নোট / ফর্মুলা' : 'Notes & Formulas'}</option>
            <option value="practice_sheet">{lang === 'bn' ? 'প্র্যাকটিস শিট' : 'Practice Sheet'}</option>
            <option value="solution">{lang === 'bn' ? 'উত্তরপত্র ও সমাধান' : 'Answer Keys & Solutions'}</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyStateBox
          title={t.sections.noDataTitle}
          desc={
            lang === 'bn'
              ? 'অ্যাডমিন প্যানেল থেকে স্টাডি ম্যাটেরিয়াল যুক্ত হলে এখানে দেখা যাবে।'
              : 'Study materials will appear here once uploaded by the administration.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((mat) => (
            <div
              key={mat.id}
              className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-teal-50 text-[#008080]">
                    {SUBJECTS.find((s) => s.id === mat.subject)?.[lang === 'bn' ? 'bn' : 'en'] || mat.subject}
                  </span>
                  {mat.chapter && (
                    <span className="text-xs text-slate-500 font-semibold">{mat.chapter}</span>
                  )}
                </div>
                <h3 className="text-lg font-extrabold text-[#0A2342]">
                  {lang === 'bn' ? mat.titleBn || mat.titleEn : mat.titleEn || mat.titleBn}
                </h3>
                {mat.description && (
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{mat.description}</p>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <a
                  href={mat.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 px-4 rounded-lg bg-[#0A2342] hover:bg-[#008080] text-white text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <Download className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'ডাউনলোড / দেখুন' : 'Open / Download Resource'}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 9. NOTICES & ANNOUNCEMENTS PAGE
// ============================================================================
function NoticesPage({ lang, t, notices }) {
  const publishedNotices = notices.filter((n) => n.status === 'published');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <span className="text-xs font-extrabold uppercase text-[#008080]">
          OFFICIAL NOTICE BOARD
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2342] mt-1">
          {t.nav.notices}
        </h1>
      </div>

      {publishedNotices.length === 0 ? (
        <EmptyStateBox
          title={t.sections.noDataTitle}
          desc={t.sections.noDataDesc}
        />
      ) : (
        <div className="space-y-4">
          {publishedNotices.map((notice) => (
            <div
              key={notice.id}
              className={`bg-white rounded-xl border p-6 shadow-sm ${
                notice.pinned ? 'border-l-4 border-l-[#D97706] border-slate-200' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-slate-500">{notice.date}</span>
                {notice.pinned && (
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded bg-amber-100 text-amber-900">
                    {lang === 'bn' ? 'গুরুত্বপূর্ণ ঘোষণা' : 'Important Notice'}
                  </span>
                )}
              </div>
              <h2 className="text-lg font-extrabold text-[#0A2342]">
                {lang === 'bn' ? notice.titleBn || notice.titleEn : notice.titleEn || notice.titleBn}
              </h2>
              <p className="text-sm text-slate-700 mt-2 whitespace-pre-line leading-relaxed">
                {lang === 'bn' ? notice.descBn || notice.descEn : notice.descEn || notice.descBn}
              </p>
              {notice.attachmentUrl && (
                <a
                  href={notice.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 mt-4 text-xs font-bold text-[#008080] hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'সংযুক্ত ফাইল দেখুন' : 'View Attachment'}</span>
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 10. STUDENT DASHBOARD (Private records, charts, report export, profile edit)
// ============================================================================
function StudentDashboardPage({
  lang,
  t,
  userProfile,
  isRegisteredUser,
  exams,
  submissions,
  handleStartExam,
  navigateTo,
  showToast
}) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(userProfile?.fullName || '');
  const [editPhone, setEditPhone] = useState(userProfile?.phone || '');
  const [editInstitution, setEditInstitution] = useState(userProfile?.institution || '');

  useEffect(() => {
    if (userProfile) {
      setEditName(userProfile.fullName || '');
      setEditPhone(userProfile.phone || '');
      setEditInstitution(userProfile.institution || '');
    }
  }, [userProfile]);

  if (!isRegisteredUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <Lock className="w-12 h-12 text-[#0A2342] mx-auto mb-3" />
          <h2 className="text-xl font-extrabold text-[#0A2342]">
            {lang === 'bn' ? 'স্টুডেন্ট ড্যাশবোর্ড সুরক্ষিত' : 'Protected Student Dashboard'}
          </h2>
          <p className="text-sm text-slate-600 mt-2 mb-6">
            {lang === 'bn'
              ? 'আপনার ব্যক্তিগত প্রোফাইল, পরীক্ষার ইতিহাস এবং ফলাফল দেখতে লগইন করুন।'
              : 'Please sign in to access your private academic dashboard and examination history.'}
          </p>
          <button
            onClick={() => navigateTo('login')}
            className="px-6 py-3 rounded-lg bg-[#0A2342] text-white font-bold text-sm"
          >
            {t.nav.login}
          </button>
        </div>
      </div>
    );
  }

  const mySubmissions = submissions.filter((s) => s.studentUid === userProfile.uid);
  const completedExamIds = new Set(mySubmissions.map((s) => s.examId));
  const availableExams = exams.filter(
    (e) => e.published && !e.isPractice && !completedExamIds.has(e.id)
  );

  // Aggregate Stats
  const totalMarksObtained = mySubmissions.reduce((acc, s) => acc + (Number(s.finalScore) || 0), 0);
  const avgAccuracy =
    mySubmissions.length > 0
      ? Math.round(
          mySubmissions.reduce((acc, s) => acc + (Number(s.accuracy) || 0), 0) /
            mySubmissions.length
        )
      : 0;

  // Subject-wise performance data for Recharts
  const subjectChartData = SUBJECTS.map((sub) => {
    const subsForSub = mySubmissions.filter((s) => s.subject === sub.id);
    const avgPct =
      subsForSub.length > 0
        ? Math.round(
            subsForSub.reduce((sum, s) => {
              const pct = s.totalMarks > 0 ? (s.finalScore / s.totalMarks) * 100 : 0;
              return sum + pct;
            }, 0) / subsForSub.length
          )
        : 0;
    return {
      subject: lang === 'bn' ? sub.bn : sub.en,
      scorePct: avgPct,
      exams: subsForSub.length
    };
  });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateDoc(getPublicDoc('users', userProfile.id), {
        fullName: editName.trim(),
        phone: editPhone.trim(),
        institution: editInstitution.trim()
      });
      setEditingProfile(false);
      showToast(
        lang === 'bn' ? 'প্রোফাইল আপডেট হয়েছে।' : 'Profile updated successfully.',
        'success'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Student Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-extrabold px-3 py-1 rounded bg-teal-50 text-[#008080] border border-teal-200 font-mono">
            ID: {userProfile.studentCode}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2342] mt-2">
            {userProfile.fullName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {userProfile.email} • {userProfile.phone}
            {userProfile.institution ? ` • ${userProfile.institution}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setEditingProfile(!editingProfile)}
            className="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-bold text-[#0A2342] hover:bg-slate-50 flex items-center gap-1.5"
          >
            <Edit3 className="w-4 h-4" />
            <span>{lang === 'bn' ? 'প্রোফাইল সম্পাদনা' : 'Edit Profile'}</span>
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-lg bg-[#0A2342] text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4 text-[#F59E0B]" />
            <span>{t.cta.downloadPdf}</span>
          </button>
        </div>
      </div>

      {/* Profile Editor Drawer */}
      {editingProfile && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.fullName}</label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.phone}</label>
            <input
              type="text"
              required
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t.auth.institution}
            </label>
            <input
              type="text"
              value={editInstitution}
              onChange={(e) => setEditInstitution(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div className="md:col-span-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingProfile(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold"
            >
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#008080] text-white text-xs font-bold"
            >
              {lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500">
            {lang === 'bn' ? 'সম্পন্ন পরীক্ষা' : 'Completed Exams'}
          </p>
          <p className="text-2xl font-extrabold text-[#0A2342] mt-1">{mySubmissions.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500">
            {lang === 'bn' ? 'মোট অর্জিত নম্বর' : 'Total Marks Earned'}
          </p>
          <p className="text-2xl font-extrabold text-[#008080] mt-1">
            {Number(totalMarksObtained.toFixed(2))}
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500">
            {lang === 'bn' ? 'গড় নির্ভুলতা' : 'Average Accuracy'}
          </p>
          <p className="text-2xl font-extrabold text-[#D97706] mt-1">{avgAccuracy}%</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500">
            {lang === 'bn' ? 'আসন্ন / চলমান পরীক্ষা' : 'Available Exams'}
          </p>
          <p className="text-2xl font-extrabold text-[#0A2342] mt-1">{availableExams.length}</p>
        </div>
      </div>

      {/* Subject-wise Performance Graph & Available Exams */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-[#0A2342] mb-4">
            {lang === 'bn'
              ? '৭টি বিষয়ে বিষয়ভিত্তিক পারফরম্যান্স (%)'
              : 'Subject-Wise Performance Across 7 Subjects (%)'}
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="scorePct" fill="#008080" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-[#0A2342] mb-4">
            {lang === 'bn' ? 'অংশগ্রহণের জন্য প্রস্তুত পরীক্ষা' : 'Available Examinations'}
          </h2>
          {availableExams.length === 0 ? (
            <EmptyStateBox
              title={lang === 'bn' ? 'কোনো বকেয়া পরীক্ষা নেই' : 'No Pending Exams'}
              desc={
                lang === 'bn'
                  ? 'নতুন পরীক্ষা প্রকাশিত হলে এখানে দেখা যাবে।'
                  : 'New examinations will appear here once published.'
              }
            />
          ) : (
            <div className="space-y-3">
              {availableExams.map((ex) => (
                <div
                  key={ex.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-sm text-[#0A2342]">
                      {lang === 'bn' ? ex.titleBn || ex.titleEn : ex.titleEn || ex.titleBn}
                    </p>
                    <p className="text-xs text-slate-500">
                      {ex.durationMinutes}m • {ex.totalMarks} {lang === 'bn' ? 'নম্বর' : 'marks'}
                    </p>
                  </div>
                  <button
                    onClick={() => handleStartExam(ex)}
                    className="px-3.5 py-2 rounded-lg bg-[#0A2342] text-white text-xs font-bold"
                  >
                    {t.cta.startExam}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Examination History & Written Feedback Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-[#0A2342] mb-4">
          {lang === 'bn'
            ? 'পরীক্ষার ইতিহাস ও লিখিত মূল্যায়নের অবস্থা'
            : 'Examination History & Written Evaluation Status'}
        </h2>

        {mySubmissions.length === 0 ? (
          <EmptyStateBox
            title={lang === 'bn' ? 'এখনও কোনো পরীক্ষায় অংশ নেননি' : 'No Examination Records Yet'}
            desc={
              lang === 'bn'
                ? 'অনলাইন পরীক্ষায় অংশ নিলে আপনার স্কোর ও বিশ্লেষণ এখানে সংরক্ষিত থাকবে।'
                : 'Your completed exams, scores, and examiner feedback will be recorded here.'
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 px-3">{lang === 'bn' ? 'পরীক্ষা' : 'Examination'}</th>
                  <th className="py-3 px-3">{lang === 'bn' ? 'তারিখ' : 'Date'}</th>
                  <th className="py-3 px-3 text-center">MCQ</th>
                  <th className="py-3 px-3 text-center">
                    {lang === 'bn' ? 'লিখিত অবস্থা' : 'Written Status'}
                  </th>
                  <th className="py-3 px-3 text-right">{lang === 'bn' ? 'মোট নম্বর' : 'Score'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {mySubmissions.map((sub) => (
                  <tr key={sub.id}>
                    <td className="py-3 px-3">
                      <p className="font-bold text-[#0A2342]">{sub.examTitle}</p>
                      {sub.examinerFeedback && (
                        <p className="text-xs text-[#008080] mt-0.5">
                          {lang === 'bn' ? 'পরীক্ষকের মন্তব্য: ' : 'Feedback: '}
                          {sub.examinerFeedback}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-500">
                      {new Date(sub.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3 text-center text-xs font-bold">{sub.mcqScore}</td>
                    <td className="py-3 px-3 text-center text-xs">
                      {sub.writtenStatus === 'pending_review' ? (
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">
                          {lang === 'bn' ? 'মূল্যায়ন চলছে' : 'Pending Review'}
                        </span>
                      ) : sub.writtenStatus === 'evaluated' ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                          {lang === 'bn' ? `মূল্যায়িত (${sub.writtenScore})` : `Graded (${sub.writtenScore})`}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-extrabold text-[#0A2342]">
                      {sub.resultPublished
                        ? `${sub.finalScore} / ${sub.totalMarks}`
                        : lang === 'bn'
                        ? 'অপ্রকাশিত'
                        : 'Awaiting Publish'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 11. ADMIN DASHBOARD (Role-Based Access: Super Admin, Admin, Examiner)
// ============================================================================
function AdminDashboardPage({
  lang,
  t,
  firebaseUser,
  userProfile,
  isAdminRole,
  isSuperAdmin,
  allUsers,
  exams,
  questions,
  submissions,
  materials,
  notices,
  chapters,
  siteSettings,
  auditLogs,
  contactMessages,
  logAdminAction,
  showToast,
  navigateTo
}) {
  const [tab, setTab] = useState('analytics');

  // Check if ANY super_admin exists in the system (Secure First-Admin Claim without hardcoded password)
  const superAdminExists = useMemo(
    () => allUsers.some((u) => u.role === 'super_admin'),
    [allUsers]
  );

  const handleClaimInitialSuperAdmin = async () => {
    if (!firebaseUser || firebaseUser.isAnonymous || !userProfile) {
      showToast(
        lang === 'bn'
          ? 'প্রথমে আপনার ব্যক্তিগত অ্যাকাউন্ট দিয়ে নিবন্ধন ও লগইন করুন।'
          : 'Please register and sign in with your personal account first.',
        'warning'
      );
      navigateTo('login');
      return;
    }
    if (superAdminExists) {
      showToast(
        lang === 'bn'
          ? 'ইতিমধ্যে একজন সুপার অ্যাডমিন নিযুক্ত আছেন।'
          : 'A Super Admin is already configured for this institution.',
        'error'
      );
      return;
    }

    try {
      await updateDoc(getPublicDoc('users', userProfile.id), {
        role: 'super_admin'
      });
      await addDoc(getPublicCol('auditLogs'), {
        actorUid: userProfile.uid,
        actorName: userProfile.fullName,
        actorRole: 'super_admin',
        action: 'INITIAL_SUPER_ADMIN_CLAIMED',
        details: `Initial Super Admin role assigned to ${userProfile.email}`,
        timestamp: new Date().toISOString()
      });
      showToast(
        lang === 'bn'
          ? 'অভিনন্দন! আপনি সফলভাবে সুপার অ্যাডমিন হিসেবে নিযুক্ত হয়েছেন।'
          : 'Super Admin role securely assigned to your account.',
        'success'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Unauthorized / Initial Setup Screen
  if (!isAdminRole) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center">
          <Shield className="w-12 h-12 text-[#0A2342] mx-auto mb-3" />
          <h1 className="text-2xl font-extrabold text-[#0A2342]">
            {lang === 'bn' ? 'সুরক্ষিত অ্যাডমিন প্যানেল' : 'Restricted Administrative Portal'}
          </h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            {lang === 'bn'
              ? 'শুধুমাত্র অনুমোদিত সুপার অ্যাডমিন, অ্যাডমিন এবং পরীক্ষকগণ এই প্যানেলে প্রবেশ করতে পারবেন।'
              : 'Access is restricted to authorized Super Admins, Admins, and Examiners.'}
          </p>

          {!superAdminExists && (
            <div className="mt-6 p-5 rounded-xl bg-amber-50 border border-amber-200 text-left">
              <p className="text-xs font-extrabold text-amber-900 uppercase">
                {lang === 'bn' ? 'প্রাথমিক সুপার অ্যাডমিন সেটআপ' : 'Initial Super Admin Setup'}
              </p>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                {lang === 'bn'
                  ? 'এই প্ল্যাটফর্মে এখনও কোনো সুপার অ্যাডমিন সেট করা হয়নি। আপনার নিবন্ধিত অ্যাকাউন্টটিকে প্রথম সুপার অ্যাডমিন হিসেবে সেট করতে নিচের বাটনে ক্লিক করুন।'
                  : 'No Super Admin has been configured yet. Sign in with your registered account and claim the initial Super Admin role securely.'}
              </p>
              <button
                onClick={handleClaimInitialSuperAdmin}
                className="mt-4 w-full py-2.5 px-4 rounded-lg bg-[#0A2342] hover:bg-[#008080] text-white font-bold text-xs transition"
              >
                {userProfile
                  ? lang === 'bn'
                    ? `${userProfile.fullName}-কে সুপার অ্যাডমিন করুন`
                    : `Assign Super Admin to ${userProfile.fullName}`
                  : lang === 'bn'
                  ? 'প্রথমে নিবন্ধন / লগইন করুন'
                  : 'Register / Sign In First'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Admin Top Header */}
      <div className="bg-[#0A2342] text-white rounded-2xl p-6 sm:p-8 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded bg-[#D97706] text-white">
            ROLE: {userProfile.role.toUpperCase()}
          </span>
          <h1 className="text-2xl font-extrabold mt-2">{t.nav.admin}</h1>
          <p className="text-xs text-teal-300 mt-0.5">
            {userProfile.fullName} ({userProfile.email})
          </p>
        </div>

        {/* Admin Sub-Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'analytics', label: lang === 'bn' ? 'অ্যানালিটিক্স' : 'Analytics' },
            { id: 'exams', label: lang === 'bn' ? 'পরীক্ষা ও প্রশ্ন' : 'Exams & Questions' },
            { id: 'results', label: lang === 'bn' ? 'ফলাফল ও মূল্যায়ন' : 'Results & Grading' },
            { id: 'content', label: lang === 'bn' ? 'কন্টেন্ট ও নোটিশ' : 'CMS & Notices' },
            { id: 'students', label: lang === 'bn' ? 'শিক্ষার্থী ও রোল' : 'Students & Roles' },
            { id: 'audit', label: lang === 'bn' ? 'অডিট লগ' : 'Audit Logs' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                tab === item.id
                  ? 'bg-[#008080] text-white'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB A: ANALYTICS */}
      {tab === 'analytics' && (
        <AdminAnalyticsTab
          lang={lang}
          allUsers={allUsers}
          exams={exams}
          submissions={submissions}
          contactMessages={contactMessages}
        />
      )}

      {/* TAB B & C: EXAM & QUESTION MANAGEMENT (Includes Bulk JSON Import) */}
      {tab === 'exams' && (
        <AdminExamQuestionTab
          lang={lang}
          exams={exams}
          questions={questions}
          logAdminAction={logAdminAction}
          showToast={showToast}
        />
      )}

      {/* TAB D: RESULT MANAGEMENT & WRITTEN EVALUATION + CSV EXPORT */}
      {tab === 'results' && (
        <AdminResultsTab
          lang={lang}
          exams={exams}
          submissions={submissions}
          logAdminAction={logAdminAction}
          showToast={showToast}
        />
      )}

      {/* TAB E: CONTENT MANAGEMENT (Logo, About, Contact, Chapters, Materials, Notices) */}
      {tab === 'content' && (
        <AdminContentTab
          lang={lang}
          siteSettings={siteSettings}
          chapters={chapters}
          materials={materials}
          notices={notices}
          logAdminAction={logAdminAction}
          showToast={showToast}
        />
      )}

      {/* TAB F: STUDENT MANAGEMENT & ROLE-BASED ACCESS CONTROL */}
      {tab === 'students' && (
        <AdminStudentsTab
          lang={lang}
          allUsers={allUsers}
          isSuperAdmin={isSuperAdmin}
          logAdminAction={logAdminAction}
          showToast={showToast}
        />
      )}

      {/* AUDIT LOGS */}
      {tab === 'audit' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-[#0A2342] mb-4">
            {lang === 'bn' ? 'অ্যাডমিন অ্যাক্টিভিটি অডিট লগ' : 'Administrative Security Audit Logs'}
          </h2>
          {auditLogs.length === 0 ? (
            <EmptyStateBox
              title={lang === 'bn' ? 'কোনো লগ রেকর্ড নেই' : 'No Audit Logs Yet'}
              desc={lang === 'bn' ? 'অ্যাডমিন কার্যক্রম এখানে রেকর্ড হবে।' : 'Administrative actions will appear here.'}
            />
          ) : (
            <div className="space-y-2.5">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-extrabold text-[#0A2342]">{log.action}</span> —{' '}
                    <span className="text-slate-700">{log.details}</span>
                    <p className="text-slate-500 mt-0.5">
                      By: {log.actorName} ({log.actorRole})
                    </p>
                  </div>
                  <span className="font-mono text-slate-400">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Admin Sub-Tab: Analytics & Contact Messages
function AdminAnalyticsTab({ lang, allUsers, exams, submissions, contactMessages }) {
  const students = allUsers.filter((u) => u.role === 'student' || !u.role);
  const scores = submissions.map((s) => Number(s.finalScore || 0));
  const avgScore =
    scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2) : 0;
  const highestScore = scores.length > 0 ? Math.max(...scores) : 0;
  const lowestScore = scores.length > 0 ? Math.min(...scores) : 0;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500">
            {lang === 'bn' ? 'নিবন্ধিত শিক্ষার্থী' : 'Registered Students'}
          </p>
          <p className="text-2xl font-extrabold text-[#0A2342] mt-1">{students.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500">
            {lang === 'bn' ? 'মোট পরীক্ষা' : 'Total Examinations'}
          </p>
          <p className="text-2xl font-extrabold text-[#008080] mt-1">{exams.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500">
            {lang === 'bn' ? 'পরীক্ষায় অংশগ্রহণ' : 'Total Submissions'}
          </p>
          <p className="text-2xl font-extrabold text-[#0A2342] mt-1">{submissions.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500">
            {lang === 'bn' ? 'গড় স্কোর' : 'Average Score'}
          </p>
          <p className="text-2xl font-extrabold text-[#D97706] mt-1">{avgScore}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500">
            {lang === 'bn' ? 'সর্বোচ্চ / সর্বনিম্ন' : 'Highest / Lowest'}
          </p>
          <p className="text-xl font-extrabold text-[#0A2342] mt-1">
            {highestScore} / {lowestScore}
          </p>
        </div>
      </div>

      {/* Contact Messages Inbox */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-lg font-extrabold text-[#0A2342] mb-4">
          {lang === 'bn' ? 'যোগাযোগ ফর্ম বার্তাসমূহ' : 'Contact Us Messages'} ({contactMessages.length})
        </h3>
        {contactMessages.length === 0 ? (
          <EmptyStateBox
            title={lang === 'bn' ? 'কোনো বার্তা নেই' : 'No Messages Yet'}
            desc={lang === 'bn' ? 'শিক্ষার্থীদের পাঠানো বার্তা এখানে দেখা যাবে।' : 'Submitted inquiries will appear here.'}
          />
        ) : (
          <div className="space-y-3">
            {contactMessages.map((msg) => (
              <div key={msg.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span className="font-bold text-[#0A2342]">
                    {msg.name} ({msg.email})
                  </span>
                  <span>{new Date(msg.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-xs font-bold text-[#008080]">{msg.subject}</p>
                <p className="text-sm text-slate-700 mt-1">{msg.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Admin Sub-Tab: Exam & Question Management
function AdminExamQuestionTab({ lang, exams, questions, logAdminAction, showToast }) {
  const [titleBn, setTitleBn] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [subject, setSubject] = useState('math');
  const [admissionTrack, setAdmissionTrack] = useState('general');
  const [examType, setExamType] = useState('mcq');
  const [isPractice, setIsPractice] = useState(false);
  const [date, setDate] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [totalMarks, setTotalMarks] = useState(25);
  const [marksPerQuestion, setMarksPerQuestion] = useState(1);
  const [negativeMarking, setNegativeMarking] = useState(true);
  const [negativeMarkValue, setNegativeMarkValue] = useState(0.25);
  const [randomizeQuestions, setRandomizeQuestions] = useState(true);
  const [randomizeOptions, setRandomizeOptions] = useState(true);
  const [resultMode, setResultMode] = useState('instant');
  const [instructionsBn, setInstructionsBn] = useState('');

  // Question Builder State
  const [selectedExamForQ, setSelectedExamForQ] = useState('');
  const [qType, setQType] = useState('mcq');
  const [questionBn, setQuestionBn] = useState('');
  const [questionEn, setQuestionEn] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [qMarks, setQMarks] = useState(1);
  const [explanationBn, setExplanationBn] = useState('');
  const [bulkJson, setBulkJson] = useState('');

  const handleCreateExam = async (e) => {
    e.preventDefault();
    try {
      const docRef = await addDoc(getPublicCol('exams'), {
        titleBn,
        titleEn,
        subject,
        admissionTrack,
        examType,
        isPractice,
        date,
        durationMinutes: Number(durationMinutes),
        totalMarks: Number(totalMarks),
        marksPerQuestion: Number(marksPerQuestion),
        negativeMarking,
        negativeMarkValue: Number(negativeMarkValue),
        randomizeQuestions,
        randomizeOptions,
        resultMode,
        instructionsBn,
        published: true,
        createdAt: new Date().toISOString()
      });
      await logAdminAction('EXAM_CREATED', `Created exam: ${titleEn || titleBn}`);
      setSelectedExamForQ(docRef.id);
      setTitleBn('');
      setTitleEn('');
      showToast(
        lang === 'bn' ? 'নতুন পরীক্ষা সফলভাবে তৈরি হয়েছে!' : 'Examination created successfully!',
        'success'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddSingleQuestion = async (e) => {
    e.preventDefault();
    if (!selectedExamForQ) {
      showToast(
        lang === 'bn' ? 'অনুগ্রহ করে প্রথমে একটি পরীক্ষা নির্বাচন করুন।' : 'Please select an exam first.',
        'warning'
      );
      return;
    }
    try {
      await addDoc(getPublicCol('questions'), {
        examId: selectedExamForQ,
        type: qType,
        questionBn,
        questionEn,
        options: qType === 'mcq' ? [optA, optB, optC, optD] : [],
        correctIndex: Number(correctIndex),
        marks: Number(qMarks),
        explanationBn,
        createdAt: new Date().toISOString()
      });
      await logAdminAction('QUESTION_ADDED', `Added ${qType} question to exam ${selectedExamForQ}`);
      setQuestionBn('');
      setQuestionEn('');
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
      setExplanationBn('');
      showToast(lang === 'bn' ? 'প্রশ্ন যুক্ত হয়েছে!' : 'Question added to bank!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleBulkImport = async () => {
    if (!selectedExamForQ || !bulkJson.trim()) return;
    try {
      const parsed = JSON.parse(bulkJson);
      if (!Array.isArray(parsed)) throw new Error('JSON must be an array of question objects.');
      for (const item of parsed) {
        await addDoc(getPublicCol('questions'), {
          examId: selectedExamForQ,
          type: item.type || 'mcq',
          questionBn: item.questionBn || item.question || '',
          questionEn: item.questionEn || item.question || '',
          options: item.options || [],
          correctIndex: Number(item.correctIndex ?? 0),
          marks: Number(item.marks ?? 1),
          explanationBn: item.explanationBn || item.explanation || '',
          createdAt: new Date().toISOString()
        });
      }
      await logAdminAction('BULK_QUESTIONS_IMPORTED', `Imported ${parsed.length} questions`);
      setBulkJson('');
      showToast(`${parsed.length} questions imported!`, 'success');
    } catch (err) {
      showToast(`Bulk Import Error: ${err.message}`, 'error');
    }
  };

  const toggleExamPublish = async (exam) => {
    await updateDoc(getPublicDoc('exams', exam.id), { published: !exam.published });
    await logAdminAction('EXAM_PUBLISH_TOGGLED', `${exam.titleEn || exam.titleBn} -> ${!exam.published}`);
  };

  const handleDeleteExam = async (exam) => {
    await deleteDoc(getPublicDoc('exams', exam.id));
    await logAdminAction('EXAM_DELETED', `Deleted exam: ${exam.titleEn || exam.titleBn}`);
    showToast(lang === 'bn' ? 'পরীক্ষা মুছে ফেলা হয়েছে।' : 'Examination deleted.', 'info');
  };

  return (
    <div className="space-y-8">
      {/* Create Exam Form */}
      <form
        onSubmit={handleCreateExam}
        className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5"
      >
        <h2 className="text-lg font-extrabold text-[#0A2342]">
          {lang === 'bn' ? 'নতুন পরীক্ষা / মক টেস্ট তৈরি করুন' : 'Create New Examination / Mock Test'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {lang === 'bn' ? 'পরীক্ষার শিরোনাম (বাংলা)' : 'Exam Title (Bangla)'}
            </label>
            <input
              type="text"
              required
              value={titleBn}
              onChange={(e) => setTitleBn(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {lang === 'bn' ? 'পরীক্ষার শিরোনাম (English)' : 'Exam Title (English)'}
            </label>
            <input
              type="text"
              required
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {lang === 'bn' ? 'বিষয় (৭টি বিষয়)' : 'Subject (7 Subjects)'}
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.bn} ({s.en})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {lang === 'bn' ? 'ভর্তি ইউনিট / ক্যাটাগরি' : 'Admission Track / Format'}
            </label>
            <select
              value={admissionTrack}
              onChange={(e) => setAdmissionTrack(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              {ADMISSION_TRACKS.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.bn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {lang === 'bn' ? 'পরীক্ষার ধরন' : 'Question Format'}
            </label>
            <select
              value={examType}
              onChange={(e) => setExamType(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              <option value="mcq">MCQ Examination</option>
              <option value="written">Written Examination</option>
              <option value="mixed">Combined (MCQ + Written)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {lang === 'bn' ? 'তারিখ' : 'Scheduled Date'}
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {lang === 'bn' ? 'সময়কাল (মিনিট)' : 'Duration (Minutes)'}
            </label>
            <input
              type="number"
              min="1"
              required
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {lang === 'bn' ? 'মোট নম্বর' : 'Total Marks'}
            </label>
            <input
              type="number"
              min="1"
              required
              value={totalMarks}
              onChange={(e) => setTotalMarks(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {lang === 'bn' ? 'নেগেটিভ মার্কিং (প্রতি ভুলে)' : 'Negative Mark Penalty'}
            </label>
            <input
              type="number"
              step="0.05"
              min="0"
              value={negativeMarkValue}
              onChange={(e) => setNegativeMarkValue(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-xs font-bold text-slate-700 pt-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={negativeMarking}
              onChange={(e) => setNegativeMarking(e.target.checked)}
            />
            <span>{lang === 'bn' ? 'নেগেটিভ মার্কিং চালু' : 'Enable Negative Marking'}</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={randomizeQuestions}
              onChange={(e) => setRandomizeQuestions(e.target.checked)}
            />
            <span>{lang === 'bn' ? 'প্রশ্ন এলোমেলো (Randomize)' : 'Randomize Question Order'}</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={randomizeOptions}
              onChange={(e) => setRandomizeOptions(e.target.checked)}
            />
            <span>{lang === 'bn' ? 'অপশন এলোমেলো' : 'Randomize Option Order'}</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-[#008080]">
            <input
              type="checkbox"
              checked={isPractice}
              onChange={(e) => setIsPractice(e.target.checked)}
            />
            <span>{lang === 'bn' ? 'সেলফ-পেসড প্র্যাকটিস টেস্ট হিসেবে সেট করুন' : 'Mark as Self-Paced Practice Test'}</span>
          </label>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            {lang === 'bn' ? 'বিশেষ নির্দেশাবলি (ঐচ্ছিক)' : 'Custom Exam Instructions (Optional)'}
          </label>
          <input
            type="text"
            value={instructionsBn}
            onChange={(e) => setInstructionsBn(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-lg bg-[#0A2342] hover:bg-[#008080] text-white font-bold text-sm transition"
        >
          {lang === 'bn' ? '+ পরীক্ষা তৈরি করুন' : '+ Create Examination'}
        </button>
      </form>

      {/* Question Bank Builder */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-lg font-extrabold text-[#0A2342]">
            {lang === 'bn' ? 'প্রশ্ন ব্যাংক ম্যানেজমেন্ট' : 'Question Bank Management'}
          </h2>

          <select
            value={selectedExamForQ}
            onChange={(e) => setSelectedExamForQ(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-bold text-[#0A2342]"
          >
            <option value="">
              {lang === 'bn' ? '-- পরীক্ষা নির্বাচন করুন --' : '-- Select Target Examination --'}
            </option>
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.titleBn || ex.titleEn} ({questions.filter((q) => q.examId === ex.id).length} Qs)
              </option>
            ))}
          </select>
        </div>

        <form onSubmit={handleAddSingleQuestion} className="space-y-4 border-t border-slate-100 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Question Type</label>
              <select
                value={qType}
                onChange={(e) => setQType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              >
                <option value="mcq">MCQ (Multiple Choice)</option>
                <option value="written">Written / Mathematical Problem</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Marks</label>
              <input
                type="number"
                step="0.5"
                value={qMarks}
                onChange={(e) => setQMarks(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            {qType === 'mcq' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Correct Option (0=A, 1=B, 2=C, 3=D)
                </label>
                <select
                  value={correctIndex}
                  onChange={(e) => setCorrectIndex(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  <option value={0}>Option A (0)</option>
                  <option value={1}>Option B (1)</option>
                  <option value={2}>Option C (2)</option>
                  <option value={3}>Option D (3)</option>
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {lang === 'bn' ? 'প্রশ্ন (বাংলা)' : 'Question Text (Bangla)'}
              </label>
              <textarea
                rows={2}
                required
                value={questionBn}
                onChange={(e) => setQuestionBn(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {lang === 'bn' ? 'প্রশ্ন (English - ঐচ্ছিক)' : 'Question Text (English - Optional)'}
              </label>
              <textarea
                rows={2}
                value={questionEn}
                onChange={(e) => setQuestionEn(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          {qType === 'mcq' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Option A"
                value={optA}
                onChange={(e) => setOptA(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Option B"
                value={optB}
                onChange={(e) => setOptB(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Option C"
                value={optC}
                onChange={(e) => setOptC(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Option D"
                value={optD}
                onChange={(e) => setOptD(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {lang === 'bn' ? 'ব্যাখ্যা / সমাধান (ঐচ্ছিক)' : 'Detailed Solution / Explanation'}
            </label>
            <input
              type="text"
              value={explanationBn}
              onChange={(e) => setExplanationBn(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#008080] text-white font-bold text-xs"
          >
            {lang === 'bn' ? '+ প্রশ্ন যুক্ত করুন' : '+ Add Question'}
          </button>
        </form>

        {/* Bulk JSON Import */}
        <div className="pt-4 border-t border-slate-100">
          <label className="block text-xs font-bold text-slate-700 mb-1">
            {lang === 'bn'
              ? 'বাল্ক প্রশ্ন ইমপোর্ট (JSON Format)'
              : 'Bulk Question Import (JSON Array)'}
          </label>
          <textarea
            rows={3}
            value={bulkJson}
            onChange={(e) => setBulkJson(e.target.value)}
            placeholder='[{"questionBn":"d/dx(sin x) = ?","options":["cos x","-cos x","tan x","sec x"],"correctIndex":0,"marks":1}]'
            className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-xs"
          />
          <button
            type="button"
            onClick={handleBulkImport}
            className="mt-2 px-4 py-2 rounded-lg bg-slate-800 text-white text-xs font-bold"
          >
            {lang === 'bn' ? 'JSON ইমপোর্ট করুন' : 'Import JSON Questions'}
          </button>
        </div>
      </div>

      {/* Existing Exams List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-[#0A2342] mb-4">
          {lang === 'bn' ? 'তৈরিকৃত পরীক্ষাসমূহ' : 'Configured Examinations'} ({exams.length})
        </h2>
        <div className="space-y-3">
          {exams.map((ex) => (
            <div
              key={ex.id}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="font-extrabold text-sm text-[#0A2342]">
                  {ex.titleBn || ex.titleEn} {ex.isPractice ? '[Practice]' : ''}
                </p>
                <p className="text-xs text-slate-500">
                  {ex.subject} • {ex.durationMinutes}m • {ex.totalMarks} marks •{' '}
                  {questions.filter((q) => q.examId === ex.id).length} Questions
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleExamPublish(ex)}
                  className={`px-3 py-1.5 rounded text-xs font-bold ${
                    ex.published
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {ex.published ? 'Published' : 'Unpublished'}
                </button>
                <button
                  onClick={() => handleDeleteExam(ex)}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Admin Sub-Tab: Results Management, Manual Written Evaluation & CSV Export
function AdminResultsTab({ lang, submissions, logAdminAction, showToast }) {
  const [gradingSub, setGradingSub] = useState(null);
  const [writtenMarksInput, setWrittenMarksInput] = useState(0);
  const [feedbackInput, setFeedbackInput] = useState('');

  const handleSaveEvaluation = async (e) => {
    e.preventDefault();
    if (!gradingSub) return;
    try {
      const newWritten = Number(writtenMarksInput);
      const newFinal = Number((Number(gradingSub.mcqScore || 0) + newWritten).toFixed(2));
      await updateDoc(getPublicDoc('submissions', gradingSub.id), {
        writtenScore: newWritten,
        finalScore: newFinal,
        examinerFeedback: feedbackInput,
        writtenStatus: 'evaluated',
        resultPublished: true
      });
      await logAdminAction(
        'WRITTEN_EXAM_GRADED',
        `Graded ${gradingSub.studentName} (${gradingSub.examTitle}): Written=${newWritten}, Final=${newFinal}`
      );
      setGradingSub(null);
      showToast(lang === 'bn' ? 'মূল্যায়ন ও নম্বর সংরক্ষিত হয়েছে।' : 'Evaluation saved!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleResultPublish = async (sub) => {
    await updateDoc(getPublicDoc('submissions', sub.id), {
      resultPublished: !sub.resultPublished
    });
    await logAdminAction(
      'RESULT_VISIBILITY_CHANGED',
      `${sub.studentName} (${sub.examTitle}) -> ${!sub.resultPublished}`
    );
  };

  const handleExportCsv = () => {
    const rows = submissions.map((s) => ({
      StudentID: s.studentCode,
      StudentName: s.studentName,
      Exam: s.examTitle,
      Subject: s.subject,
      MCQ_Score: s.mcqScore,
      Written_Score: s.writtenScore || 0,
      Final_Score: s.finalScore,
      Total_Marks: s.totalMarks,
      Accuracy: `${s.accuracy}%`,
      Published: s.resultPublished ? 'Yes' : 'No'
    }));
    exportToCsv(`CMF_Results_${new Date().toISOString().slice(0, 10)}.csv`, rows);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-extrabold text-[#0A2342]">
          {lang === 'bn' ? 'ফলাফল ও লিখিত উত্তরপত্র মূল্যায়ন' : 'Result Management & Written Grading'}
        </h2>
        <button
          onClick={handleExportCsv}
          className="px-4 py-2 rounded-lg bg-[#008080] text-white text-xs font-bold flex items-center gap-1.5"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>{lang === 'bn' ? 'CSV এক্সপোর্ট করুন' : 'Export Results CSV'}</span>
        </button>
      </div>

      {/* Written Grading Modal */}
      {gradingSub && (
        <form
          onSubmit={handleSaveEvaluation}
          className="p-5 rounded-xl bg-amber-50 border border-amber-300 space-y-4"
        >
          <h3 className="font-extrabold text-sm text-[#0A2342]">
            Evaluating: {gradingSub.studentName} — {gradingSub.examTitle}
          </h3>
          <div className="text-xs bg-white p-3 rounded border border-slate-200 space-y-2 max-h-48 overflow-y-auto">
            <p className="font-bold text-slate-700">Submitted Answers:</p>
            <pre className="whitespace-pre-wrap font-sans text-slate-800">
              {JSON.stringify(gradingSub.answers, null, 2)}
            </pre>
            {gradingSub.writtenFiles && Object.keys(gradingSub.writtenFiles).length > 0 && (
              <p className="text-[#008080] font-bold">
                Attached Answer Sheet Files: {Object.keys(gradingSub.writtenFiles).length}
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Written Marks Allocation</label>
              <input
                type="number"
                step="0.5"
                required
                value={writtenMarksInput}
                onChange={(e) => setWrittenMarksInput(e.target.value)}
                className="w-full px-3 py-2 rounded border border-slate-300 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Examiner Feedback</label>
              <input
                type="text"
                value={feedbackInput}
                onChange={(e) => setFeedbackInput(e.target.value)}
                className="w-full px-3 py-2 rounded border border-slate-300 text-sm bg-white"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded bg-[#0A2342] text-white text-xs font-bold"
            >
              Save Marks & Publish
            </button>
            <button
              type="button"
              onClick={() => setGradingSub(null)}
              className="px-4 py-2 rounded border border-slate-300 bg-white text-xs font-bold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {submissions.length === 0 ? (
        <EmptyStateBox
          title={lang === 'bn' ? 'কোনো উত্তরপত্র জমা পড়েনি' : 'No Submissions Yet'}
          desc={lang === 'bn' ? 'শিক্ষার্থীরা পরীক্ষা দিলে এখানে দেখা যাবে।' : 'Student exam submissions will appear here.'}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 px-3">Student</th>
                <th className="py-3 px-3">Exam</th>
                <th className="py-3 px-3 text-center">MCQ</th>
                <th className="py-3 px-3 text-center">Written</th>
                <th className="py-3 px-3 text-center">Final</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {submissions.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 px-3 font-bold text-[#0A2342]">
                    {s.studentName} <span className="text-xs font-mono text-slate-400">({s.studentCode})</span>
                  </td>
                  <td className="py-3 px-3 text-xs">{s.examTitle}</td>
                  <td className="py-3 px-3 text-center text-xs">{s.mcqScore}</td>
                  <td className="py-3 px-3 text-center text-xs">{s.writtenScore || 0}</td>
                  <td className="py-3 px-3 text-center font-extrabold text-[#008080]">
                    {s.finalScore} / {s.totalMarks}
                  </td>
                  <td className="py-3 px-3 text-right space-x-2">
                    <button
                      onClick={() => {
                        setGradingSub(s);
                        setWrittenMarksInput(s.writtenScore || 0);
                        setFeedbackInput(s.examinerFeedback || '');
                      }}
                      className="px-2.5 py-1 rounded bg-amber-100 text-amber-900 text-xs font-bold"
                    >
                      Grade / Edit
                    </button>
                    <button
                      onClick={() => toggleResultPublish(s)}
                      className={`px-2.5 py-1 rounded text-xs font-bold ${
                        s.resultPublished
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {s.resultPublished ? 'Published' : 'Hidden'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// Admin Sub-Tab: CMS (Logo Upload/Replace, About CMF, Contact, Chapters, Materials, Notices)
function AdminContentTab({
  lang,
  siteSettings,
  chapters,
  materials,
  notices,
  logAdminAction,
  showToast
}) {
  const [settingsForm, setSettingsForm] = useState(siteSettings);

  // Notice Form
  const [noticeTitleBn, setNoticeTitleBn] = useState('');
  const [noticeTitleEn, setNoticeTitleEn] = useState('');
  const [noticeDescBn, setNoticeDescBn] = useState('');
  const [noticePinned, setNoticePinned] = useState(false);

  // Material Form
  const [matSubject, setMatSubject] = useState('math');
  const [matTitleBn, setMatTitleBn] = useState('');
  const [matTitleEn, setMatTitleEn] = useState('');
  const [matCategory, setMatCategory] = useState('notes');
  const [matUrl, setMatUrl] = useState('');

  // Chapter Form
  const [chapSubject, setChapSubject] = useState('math');
  const [chapTitleBn, setChapTitleBn] = useState('');
  const [chapTitleEn, setChapTitleEn] = useState('');
  const [chapSummaryBn, setChapSummaryBn] = useState('');

  const handleSaveSiteSettings = async (e) => {
    e.preventDefault();
    try {
      await setDoc(getPublicDoc('settings', 'siteConfig'), settingsForm, { merge: true });
      await logAdminAction('SITE_BRANDING_CMS_UPDATED', 'Updated site settings, branding, or contact info');
      showToast(lang === 'bn' ? 'ওয়েবসাইট সেটিংস সংরক্ষিত হয়েছে।' : 'Site settings updated!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleLogoFileUpload = (file) => {
    if (!file) return;
    if (file.size > 500 * 1024) {
      showToast('Logo image must be under 500KB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSettingsForm((prev) => ({ ...prev, logoUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handlePublishNotice = async (e) => {
    e.preventDefault();
    await addDoc(getPublicCol('notices'), {
      titleBn: noticeTitleBn,
      titleEn: noticeTitleEn,
      descBn: noticeDescBn,
      descEn: noticeDescBn,
      pinned: noticePinned,
      status: 'published',
      date: new Date().toISOString().slice(0, 10)
    });
    await logAdminAction('NOTICE_PUBLISHED', noticeTitleEn || noticeTitleBn);
    setNoticeTitleBn('');
    setNoticeTitleEn('');
    setNoticeDescBn('');
    showToast(lang === 'bn' ? 'নোটিশ প্রকাশিত হয়েছে!' : 'Notice published!', 'success');
  };

  const handleAddMaterial = async (e) => {
    e.preventDefault();
    await addDoc(getPublicCol('materials'), {
      subject: matSubject,
      titleBn: matTitleBn,
      titleEn: matTitleEn,
      category: matCategory,
      fileUrl: matUrl,
      createdAt: new Date().toISOString()
    });
    await logAdminAction('MATERIAL_UPLOADED', matTitleEn || matTitleBn);
    setMatTitleBn('');
    setMatTitleEn('');
    setMatUrl('');
    showToast(lang === 'bn' ? 'স্টাডি ম্যাটেরিয়াল যুক্ত হয়েছে!' : 'Study material added!', 'success');
  };

  const handleAddChapter = async (e) => {
    e.preventDefault();
    await addDoc(getPublicCol('chapters'), {
      subject: chapSubject,
      titleBn: chapTitleBn,
      titleEn: chapTitleEn,
      summaryBn: chapSummaryBn,
      published: true,
      order: chapters.length + 1
    });
    await logAdminAction('CHAPTER_ADDED', chapTitleEn || chapTitleBn);
    setChapTitleBn('');
    setChapTitleEn('');
    setChapSummaryBn('');
    showToast(lang === 'bn' ? 'অধ্যায় যুক্ত হয়েছে!' : 'Chapter added!', 'success');
  };

  return (
    <div className="space-y-8">
      {/* Branding, Logo Upload, About CMF & Contact Editor */}
      <form
        onSubmit={handleSaveSiteSettings}
        className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5"
      >
        <h2 className="text-lg font-extrabold text-[#0A2342]">
          {lang === 'bn'
            ? 'লোগো পরিবর্তন, CMF পরিচিতি ও যোগাযোগ তথ্য'
            : 'Official Logo, About CMF & Contact Configuration'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="flex items-center gap-4">
            <CmfLogo customLogoUrl={settingsForm.logoUrl} size={64} />
            <div>
              <p className="text-xs font-extrabold text-[#0A2342]">Official CMF Logo</p>
              <p className="text-[11px] text-slate-500">
                Upload PNG/JPG or paste direct image URL
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleLogoFileUpload(e.target.files?.[0])}
              className="text-xs"
            />
            <input
              type="text"
              placeholder="Or paste Logo URL..."
              value={settingsForm.logoUrl || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, logoUrl: e.target.value })}
              className="w-full px-3 py-1.5 rounded border border-slate-300 text-xs bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">About CMF (Bangla)</label>
            <textarea
              rows={3}
              value={settingsForm.aboutIntroBn}
              onChange={(e) => setSettingsForm({ ...settingsForm, aboutIntroBn: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">About CMF (English)</label>
            <textarea
              rows={3}
              value={settingsForm.aboutIntroEn}
              onChange={(e) => setSettingsForm({ ...settingsForm, aboutIntroEn: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Official Email</label>
            <input
              type="email"
              value={settingsForm.contactEmail || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, contactEmail: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Contact Phone Number</label>
            <input
              type="text"
              value={settingsForm.contactPhone || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, contactPhone: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Official Facebook Page URL</label>
            <input
              type="url"
              value={settingsForm.facebookUrl || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">YouTube / Social URL</label>
            <input
              type="url"
              value={settingsForm.youtubeUrl || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, youtubeUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-lg bg-[#0A2342] text-white font-bold text-xs"
        >
          {lang === 'bn' ? 'সেটিংস সংরক্ষণ করুন' : 'Save Institutional Settings'}
        </button>
      </form>

      {/* Publish Notice, Add Chapter, Upload Material */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Notice Publisher */}
        <form
          onSubmit={handlePublishNotice}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3"
        >
          <h3 className="font-extrabold text-base text-[#0A2342]">
            {lang === 'bn' ? 'নোটিশ প্রকাশ করুন' : 'Publish Notice'}
          </h3>
          <input
            type="text"
            required
            placeholder="Title (Bangla)"
            value={noticeTitleBn}
            onChange={(e) => setNoticeTitleBn(e.target.value)}
            className="w-full px-3 py-2 rounded border border-slate-300 text-xs"
          />
          <input
            type="text"
            placeholder="Title (English)"
            value={noticeTitleEn}
            onChange={(e) => setNoticeTitleEn(e.target.value)}
            className="w-full px-3 py-2 rounded border border-slate-300 text-xs"
          />
          <textarea
            rows={3}
            required
            placeholder="Notice Details..."
            value={noticeDescBn}
            onChange={(e) => setNoticeDescBn(e.target.value)}
            className="w-full px-3 py-2 rounded border border-slate-300 text-xs"
          />
          <label className="flex items-center gap-2 text-xs font-bold">
            <input
              type="checkbox"
              checked={noticePinned}
              onChange={(e) => setNoticePinned(e.target.checked)}
            />
            <span>Pin as Important</span>
          </label>
          <button
            type="submit"
            className="w-full py-2 rounded bg-[#008080] text-white text-xs font-bold"
          >
            Publish Notice
          </button>
          <div className="pt-2 space-y-1 max-h-36 overflow-y-auto">
            {notices.map((n) => (
              <div key={n.id} className="flex justify-between items-center text-xs bg-slate-50 p-2 rounded">
                <span className="truncate">{n.titleBn || n.titleEn}</span>
                <button
                  type="button"
                  onClick={() => deleteDoc(getPublicDoc('notices', n.id))}
                  className="text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </form>

        {/* Chapter Builder */}
        <form
          onSubmit={handleAddChapter}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3"
        >
          <h3 className="font-extrabold text-base text-[#0A2342]">
            {lang === 'bn' ? 'বিষয়ের অধ্যায় যুক্ত করুন' : 'Add Subject Chapter'}
          </h3>
          <select
            value={chapSubject}
            onChange={(e) => setChapSubject(e.target.value)}
            className="w-full px-3 py-2 rounded border border-slate-300 text-xs"
          >
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.bn} ({s.en})
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Chapter Title (Bangla)"
            value={chapTitleBn}
            onChange={(e) => setChapTitleBn(e.target.value)}
            className="w-full px-3 py-2 rounded border border-slate-300 text-xs"
          />
          <input
            type="text"
            placeholder="Chapter Title (English)"
            value={chapTitleEn}
            onChange={(e) => setChapTitleEn(e.target.value)}
            className="w-full px-3 py-2 rounded border border-slate-300 text-xs"
          />
          <textarea
            rows={2}
            placeholder="Chapter Overview..."
            value={chapSummaryBn}
            onChange={(e) => setChapSummaryBn(e.target.value)}
            className="w-full px-3 py-2 rounded border border-slate-300 text-xs"
          />
          <button
            type="submit"
            className="w-full py-2 rounded bg-[#0A2342] text-white text-xs font-bold"
          >
            Add Chapter
          </button>
          <div className="pt-2 space-y-1 max-h-36 overflow-y-auto">
            {chapters.map((c) => (
              <div key={c.id} className="flex justify-between items-center text-xs bg-slate-50 p-2 rounded">
                <span className="truncate">{c.titleBn || c.titleEn}</span>
                <button
                  type="button"
                  onClick={() => deleteDoc(getPublicDoc('chapters', c.id))}
                  className="text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </form>

        {/* Study Material Uploader */}
        <form
          onSubmit={handleAddMaterial}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3"
        >
          <h3 className="font-extrabold text-base text-[#0A2342]">
            {lang === 'bn' ? 'স্টাডি ম্যাটেরিয়াল যুক্ত করুন' : 'Upload Study Material'}
          </h3>
          <select
            value={matSubject}
            onChange={(e) => setMatSubject(e.target.value)}
            className="w-full px-3 py-2 rounded border border-slate-300 text-xs"
          >
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.bn} ({s.en})
              </option>
            ))}
          </select>
          <select
            value={matCategory}
            onChange={(e) => setMatCategory(e.target.value)}
            className="w-full px-3 py-2 rounded border border-slate-300 text-xs"
          >
            <option value="notes">Notes & Formula Sheet</option>
            <option value="practice_sheet">Practice Sheet</option>
            <option value="solution">Answer Key & Solution</option>
          </select>
          <input
            type="text"
            required
            placeholder="Material Title (Bangla)"
            value={matTitleBn}
            onChange={(e) => setMatTitleBn(e.target.value)}
            className="w-full px-3 py-2 rounded border border-slate-300 text-xs"
          />
          <input
            type="url"
            required
            placeholder="PDF / Google Drive / Resource URL"
            value={matUrl}
            onChange={(e) => setMatUrl(e.target.value)}
            className="w-full px-3 py-2 rounded border border-slate-300 text-xs"
          />
          <button
            type="submit"
            className="w-full py-2 rounded bg-[#D97706] text-white text-xs font-bold"
          >
            Add Resource
          </button>
          <div className="pt-2 space-y-1 max-h-36 overflow-y-auto">
            {materials.map((m) => (
              <div key={m.id} className="flex justify-between items-center text-xs bg-slate-50 p-2 rounded">
                <span className="truncate">{m.titleBn || m.titleEn}</span>
                <button
                  type="button"
                  onClick={() => deleteDoc(getPublicDoc('materials', m.id))}
                  className="text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </form>
      </div>
    </div>
  );
}

// Admin Sub-Tab: Student Management & Role-Based Access Control
function AdminStudentsTab({ lang, allUsers, isSuperAdmin, logAdminAction, showToast }) {
  const [search, setSearch] = useState('');

  const filteredUsers = allUsers.filter(
    (u) =>
      (u.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.studentCode || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleRoleChange = async (targetUser, newRole) => {
    if (!isSuperAdmin) {
      showToast('Only Super Admin can change user roles.', 'error');
      return;
    }
    await updateDoc(getPublicDoc('users', targetUser.id), { role: newRole });
    await logAdminAction('USER_ROLE_UPDATED', `${targetUser.email} -> ${newRole}`);
    showToast('Role updated.', 'success');
  };

  const handleToggleSuspend = async (targetUser) => {
    await updateDoc(getPublicDoc('users', targetUser.id), { suspended: !targetUser.suspended });
    await logAdminAction(
      'USER_SUSPENSION_TOGGLED',
      `${targetUser.email} suspended=${!targetUser.suspended}`
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-lg font-extrabold text-[#0A2342]">
          {lang === 'bn' ? 'শিক্ষার্থী ও রোল ব্যবস্থাপনা' : 'Student & Role Management'} ({allUsers.length})
        </h2>
        <input
          type="text"
          placeholder={lang === 'bn' ? 'নাম, ইমেইল বা আইডি খুঁজুন...' : 'Search name, email, ID...'}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm w-full sm:w-72"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <th className="py-3 px-3">Student ID</th>
              <th className="py-3 px-3">Name & Email</th>
              <th className="py-3 px-3">Phone</th>
              <th className="py-3 px-3">Role</th>
              <th className="py-3 px-3 text-right">Account Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.map((u) => (
              <tr key={u.id}>
                <td className="py-3 px-3 font-mono text-xs font-bold text-[#008080]">
                  {u.studentCode}
                </td>
                <td className="py-3 px-3">
                  <p className="font-bold text-[#0A2342]">{u.fullName}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </td>
                <td className="py-3 px-3 text-xs">{u.phone}</td>
                <td className="py-3 px-3">
                  <select
                    disabled={!isSuperAdmin}
                    value={u.role || 'student'}
                    onChange={(e) => handleRoleChange(u, e.target.value)}
                    className="px-2.5 py-1 rounded border border-slate-300 text-xs font-bold bg-white"
                  >
                    <option value="student">Student</option>
                    <option value="examiner">Examiner</option>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </td>
                <td className="py-3 px-3 text-right">
                  <button
                    onClick={() => handleToggleSuspend(u)}
                    className={`px-3 py-1 rounded text-xs font-bold ${
                      u.suspended
                        ? 'bg-red-100 text-red-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {u.suspended ? 'Suspended' : 'Active'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================================
// 12. CONTACT US PAGE (Admin-editable details + working Firestore message form)
// ============================================================================
function ContactPage({ lang, t, siteSettings, showToast }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await addDoc(getPublicCol('contactMessages'), {
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        createdAt: new Date().toISOString()
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast(
        lang === 'bn'
          ? 'আপনার বার্তা সফলভাবে পাঠানো হয়েছে। ধন্যবাদ!'
          : 'Your message has been sent successfully!',
        'success'
      );
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 bg-[#0A2342] text-white rounded-2xl p-8 space-y-6">
          <div>
            <span className="text-xs font-extrabold uppercase text-[#F59E0B]">GET IN TOUCH</span>
            <h1 className="text-2xl font-extrabold mt-1">{t.nav.contact}</h1>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              {lang === 'bn'
                ? 'কোর্স, অনলাইন পরীক্ষা বা প্রযুক্তিগত সহায়তার জন্য আমাদের বার্তা পাঠান।'
                : 'Reach out to CMF administration for academic queries, examination support, or guidance.'}
            </p>
          </div>

          <div className="space-y-3 text-sm">
            {siteSettings.contactEmail && (
              <div>
                <p className="text-xs text-teal-300 font-bold">Official Email</p>
                <p className="font-semibold">{siteSettings.contactEmail}</p>
              </div>
            )}
            {siteSettings.contactPhone && (
              <div>
                <p className="text-xs text-teal-300 font-bold">Contact Number</p>
                <p className="font-semibold">{siteSettings.contactPhone}</p>
              </div>
            )}
            {siteSettings.facebookUrl && (
              <div>
                <p className="text-xs text-teal-300 font-bold">Facebook Page</p>
                <a
                  href={siteSettings.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline text-amber-300 text-xs"
                >
                  {siteSettings.facebookUrl}
                </a>
              </div>
            )}
            {!siteSettings.contactEmail && !siteSettings.contactPhone && !siteSettings.facebookUrl && (
              <p className="text-xs text-slate-400 italic">
                {lang === 'bn'
                  ? 'অ্যাডমিন প্যানেল থেকে অফিসিয়াল ইমেইল ও ফোন নম্বর যুক্ত করা যাবে।'
                  : 'Official contact channels can be updated from the Admin Dashboard.'}
              </p>
            )}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="md:col-span-7 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-4"
        >
          <h2 className="text-xl font-extrabold text-[#0A2342]">
            {lang === 'bn' ? 'সরাসরি বার্তা পাঠান' : 'Send Us a Message'}
          </h2>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.fullName}</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.email}</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {lang === 'bn' ? 'বিষয়' : 'Subject'}
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {lang === 'bn' ? 'বার্তা' : 'Message'}
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="px-6 py-3 rounded-lg bg-[#008080] hover:bg-[#0D9488] text-white font-bold text-sm flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>{lang === 'bn' ? 'বার্তা পাঠান' : 'Send Message'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// AUTHENTICATION PAGE (Registration, Login, Password Reset, Unique Student ID)
// ============================================================================
function AuthPage({ lang, t, allUsers, showToast, onSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [institution, setInstitution] = useState('');
  const [academicLevel, setAcademicLevel] = useState('HSC 2026–2027');
  const [preferredLanguage, setPreferredLanguage] = useState(lang);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      showToast(lang === 'bn' ? 'সফলভাবে লগইন হয়েছে!' : 'Signed in successfully!', 'success');
      onSuccess();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      showToast(
        lang === 'bn' ? 'পাসওয়ার্ড দুটি মিলছে না।' : 'Passwords do not match.',
        'error'
      );
      return;
    }
    if (password.length < 6) {
      showToast(
        lang === 'bn' ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' : 'Password must be at least 6 characters.',
        'error'
      );
      return;
    }

    const duplicate = allUsers.some(
      (u) => (u.email || '').toLowerCase() === email.trim().toLowerCase()
    );
    if (duplicate) {
      showToast(
        lang === 'bn' ? 'এই ইমেইল দিয়ে ইতিমধ্যে অ্যাকাউন্ট খোলা হয়েছে।' : 'An account with this email already exists.',
        'error'
      );
      return;
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const studentCode = generateStudentCode();

      await setDoc(getPublicDoc('users', cred.user.uid), {
        uid: cred.user.uid,
        studentCode,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        institution: institution.trim(),
        academicLevel,
        preferredLanguage,
        role: 'student',
        suspended: false,
        createdAt: new Date().toISOString()
      });

      showToast(
        lang === 'bn'
          ? `নিবন্ধন সফল! আপনার স্টুডেন্ট আইডি: ${studentCode}`
          : `Registration complete! Your Student ID: ${studentCode}`,
        'success'
      );
      onSuccess();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      showToast(
        lang === 'bn'
          ? 'আপনার ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে।'
          : 'Password reset link sent to your email.',
        'success'
      );
      setMode('login');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-lg">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <CmfLogo size={68} />
          </div>
          <h1 className="text-xl font-extrabold text-[#0A2342]">
            {mode === 'login'
              ? t.auth.loginTitle
              : mode === 'register'
              ? t.auth.registerTitle
              : t.auth.resetTitle}
          </h1>
          <p className="text-xs text-slate-500 mt-1">{t.brandName}</p>
        </div>

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.email}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.password}</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div className="text-right">
              <button
                type="button"
                onClick={() => setMode('reset')}
                className="text-xs font-bold text-[#008080] hover:underline"
              >
                {t.auth.forgotPass}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-[#0A2342] hover:bg-[#008080] text-white font-bold text-sm transition"
            >
              {t.auth.submitLogin}
            </button>

            <div className="text-center pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setMode('register')}
                className="text-xs font-bold text-[#0A2342] hover:text-[#008080]"
              >
                {t.auth.switchRegister}
              </button>
            </div>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.fullName}</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.email}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.phone}</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.password}</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.auth.confirmPassword}
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t.auth.institution}
              </label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.auth.academicLevel}
                </label>
                <select
                  value={academicLevel}
                  onChange={(e) => setAcademicLevel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="HSC 2026–2027">HSC 2026–2027</option>
                  <option value="Admission Candidate 2026–2027">Admission Candidate 2026–2027</option>
                  <option value="HSC 1st Year">HSC 1st Year</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.auth.preferredLang}
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="bn">বাংলা (Bangla)</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-[#008080] hover:bg-[#0D9488] text-white font-bold text-sm transition mt-2"
            >
              {t.auth.submitRegister}
            </button>

            <div className="text-center pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-xs font-bold text-[#0A2342] hover:text-[#008080]"
              >
                {t.auth.switchLogin}
              </button>
            </div>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handlePasswordReset} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.email}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-[#0A2342] text-white font-bold text-sm"
            >
              {t.auth.sendReset}
            </button>
            <div className="text-center">
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-xs font-bold text-[#008080]"
              >
                {t.auth.switchLogin}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// PRIVACY POLICY & TERMS AND CONDITIONS PAGE
// ============================================================================
function LegalPage({ lang, type }) {
  const isPrivacy = type === 'privacy';
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-4">
        <h1 className="text-2xl font-extrabold text-[#0A2342]">
          {isPrivacy
            ? lang === 'bn'
              ? 'গোপনীয়তা নীতি (Privacy Policy)'
              : 'Privacy Policy'
            : lang === 'bn'
            ? 'ব্যবহারের শর্তাবলি (Terms & Conditions)'
            : 'Terms & Conditions'}
        </h1>
        <p className="text-xs text-slate-500">CMF – Calculus and Math Formulas (Session 2026–2027)</p>
        <div className="text-sm text-slate-700 space-y-3 leading-relaxed pt-4 border-t border-slate-100">
          {isPrivacy ? (
            <>
              <p>
                {lang === 'bn'
                  ? '১. তথ্য সংগ্রহ: শিক্ষার্থী নিবন্ধনের সময় সংগৃহীত নাম, ইমেইল, মোবাইল নম্বর এবং শিক্ষা প্রতিষ্ঠানের তথ্য শুধুমাত্র একাডেমিক পরিচয় যাচাই এবং পরীক্ষার ফলাফল সংরক্ষণের কাজে ব্যবহৃত হয়।'
                  : '1. Data Collection: Student registration details (name, email, phone number, institution) are collected strictly for academic identification, examination records, and result delivery.'}
              </p>
              <p>
                {lang === 'bn'
                  ? '২. তথ্যের গোপনীয়তা: পাবলিক লিডারবোর্ডে কোনো শিক্ষার্থীর মোবাইল নম্বর বা ব্যক্তিগত ইমেইল প্রকাশ করা হয় না।'
                  : '2. Privacy Protection: Private contact information such as phone numbers and email addresses are never exposed on public leaderboards.'}
              </p>
              <p>
                {lang === 'bn'
                  ? '৩. নিরাপত্তা: প্রতিটি শিক্ষার্থীর অ্যাকাউন্ট এনক্রিপ্টেড অথেনটিকেশন দ্বারা সুরক্ষিত।'
                  : '3. Security: All user accounts are protected via industry-standard authentication and role-based access controls.'}
              </p>
            </>
          ) : (
            <>
              <p>
                {lang === 'bn'
                  ? '১. একাডেমিক সততা: অনলাইন পরীক্ষায় অংশগ্রহণের সময় যেকোনো অসদুপায় অবলম্বন বা একাধিক অ্যাকাউন্ট ব্যবহার নিষিদ্ধ।'
                  : '1. Academic Integrity: Students must adhere to fair examination practices. Duplicate accounts or unauthorized interference with exam timers are prohibited.'}
              </p>
              <p>
                {lang === 'bn'
                  ? '২. কন্টেন্ট স্বত্ব: CMF প্ল্যাটফর্মে প্রকাশিত সকল প্রশ্নপত্র, লেকচার নোট এবং ফর্মুলা শিট শুধুমাত্র নিবন্ধিত শিক্ষার্থীদের ব্যক্তিগত অধ্যয়নের জন্য।'
                  : '2. Intellectual Property: All question sets, study sheets, and solutions published on CMF are intended solely for registered learners.'}
              </p>
              <p>
                {lang === 'bn'
                  ? '৩. প্রশাসনিক অধিকার: নিয়ম লঙ্ঘন করলে কর্তৃপক্ষ অ্যাকাউন্ট স্থগিত করার অধিকার সংরক্ষণ করে।'
                  : '3. Administrative Authority: CMF administration reserves the right to suspend accounts that violate institutional guidelines.'}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}