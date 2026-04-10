const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

/* ---------------- SMART ROLE SUGGESTION ---------------- */
function suggestJobRole(skills) {
  const skillsLower = skills.map(s => s.toLowerCase().trim());
  const skillText = skillsLower.join(" ");

  if (skillsLower.includes("python") && (skillsLower.includes("sql") || skillText.includes("data"))) {
    return "Data Analyst";
  } else if (skillsLower.includes("python") && (skillsLower.includes("ml") || skillText.includes("machine learning") || skillText.includes("tensorflow") || skillText.includes("pytorch"))) {
    return "Machine Learning Engineer";
  } else if (skillsLower.includes("java") && skillsLower.includes("spring")) {
    return "Java Backend Developer";
  } else if (skillsLower.includes("react") || skillsLower.includes("vue") || skillsLower.includes("angular")) {
    return "Frontend Developer";
  } else if ((skillsLower.includes("node") || skillsLower.includes("express")) && (skillsLower.includes("react") || skillsLower.includes("javascript"))) {
    return "Full Stack Developer";
  } else if (skillsLower.includes("docker") || skillsLower.includes("kubernetes") || skillsLower.includes("aws")) {
    return "DevOps Engineer";
  } else if (skillsLower.includes("python") && (skillsLower.includes("django") || skillsLower.includes("flask"))) {
    return "Python Backend Developer";
  } else if (skillsLower.includes("javascript") || skillsLower.includes("typescript")) {
    return "JavaScript Developer";
  } else {
    return "Software Developer";
  }
}

/* ---------------- FETCH JOBS FROM JSEARCH API ---------------- */
async function fetchJobsFromAPI(role, location = "India", numPages = 3) {
  const API_KEY = process.env.RAPIDAPI_KEY;
  
  if (!API_KEY) {
    console.log("No RapidAPI key found, using fallback jobs");
    return null;
  }

  const url = "https://jsearch.p.rapidapi.com/search";
  const headers = {
    "x-rapidapi-key": API_KEY,
    "x-rapidapi-host": "jsearch.p.rapidapi.com"
  };

  try {
    const response = await fetch(`${url}?query=${encodeURIComponent(role + " in " + location)}&num_pages=${numPages}`, {
      method: "GET",
      headers: headers
    });

    if (response.ok) {
      const data = await response.json();
      return data.data || [];
    }
    return null;
  } catch (error) {
    console.error("API Error:", error);
    return null;
  }
}

/* ---------------- STATIC JOB DATA (FALLBACK) ---------------- */
const JOBS = [
  // Bangalore Jobs
  { id: 1, title: "Data Scientist", company: "AnalyticsPro", skills: "python machine learning data analysis pandas numpy statistics", location: "Bangalore", type: "Full-time", salary: "₹18-28 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Data%20Scientist&location=Bangalore" },
  { id: 2, title: "Backend Developer", company: "CloudNine Tech", skills: "python django flask api sql postgresql docker", location: "Bangalore", type: "Full-time", salary: "₹14-22 LPA", source: "naukri", url: "https://www.naukri.com/backend-developer-jobs-in-bangalore" },
  { id: 3, title: "ML Engineer", company: "DeepVision AI", skills: "python deep learning tensorflow pytorch mlops kubernetes", location: "Bangalore", type: "Full-time", salary: "₹22-35 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=ML%20Engineer&location=Bangalore" },
  { id: 4, title: "React Native Developer", company: "AppForge", skills: "javascript react native typescript mobile ios android", location: "Bangalore", type: "Contract", salary: "₹16-25 LPA", source: "naukri", url: "https://www.naukri.com/react-native-developer-jobs-in-bangalore" },
  { id: 5, title: "Python Developer", company: "CoreSys", skills: "python flask fastapi sql redis celery rest api", location: "Bangalore", type: "Full-time", salary: "₹10-18 LPA", source: "naukri", url: "https://www.naukri.com/python-developer-jobs-in-bangalore" },
  { id: 6, title: "Senior Java Developer", company: "Infosys", skills: "java spring boot microservices rest api sql hibernate", location: "Bangalore", type: "Full-time", salary: "₹20-30 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Java%20Developer&location=Bangalore" },
  { id: 7, title: "AWS Solutions Architect", company: "TCS", skills: "aws ec2 s3 lambda cloudformation terraform", location: "Bangalore", type: "Full-time", salary: "₹25-40 LPA", source: "naukri", url: "https://www.naukri.com/aws-architect-jobs-in-bangalore" },
  { id: 8, title: "React Developer", company: "Flipkart", skills: "react javascript typescript redux webpack css", location: "Bangalore", type: "Full-time", salary: "₹18-28 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=React%20Developer&location=Bangalore" },
  { id: 9, title: "Node.js Developer", company: "Swiggy", skills: "node express javascript typescript mongodb postgresql", location: "Bangalore", type: "Full-time", salary: "₹15-25 LPA", source: "indeed", url: "https://www.indeed.com/jobs?q=Node.js+Developer&l=Bangalore" },
  { id: 10, title: "AI Research Scientist", company: "Google India", skills: "python tensorflow pytorch machine learning deep learning nlp", location: "Bangalore", type: "Full-time", salary: "₹40-60 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=AI%20Research&location=Bangalore" },
  
  // Hyderabad Jobs
  { id: 11, title: "Frontend Developer", company: "PixelCraft", skills: "html css javascript react typescript tailwind", location: "Hyderabad", type: "Full-time", salary: "₹12-20 LPA", source: "indeed", url: "https://www.indeed.com/jobs?q=Frontend+Developer&l=Hyderabad" },
  { id: 12, title: "DevOps Engineer", company: "InfraScale", skills: "docker kubernetes aws terraform ci cd linux bash", location: "Hyderabad", type: "Full-time", salary: "₹16-26 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=DevOps%20Engineer&location=Hyderabad" },
  { id: 13, title: "NLP Engineer", company: "LangTech", skills: "python nlp transformers huggingface spacy deep learning", location: "Hyderabad", type: "Full-time", salary: "₹20-32 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=NLP%20Engineer&location=Hyderabad" },
  { id: 14, title: "UI/UX Designer", company: "DesignLab", skills: "figma sketch adobe xd prototyping user research wireframing css", location: "Hyderabad", type: "Full-time", salary: "₹10-18 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=UI%20UX%20Designer&location=Hyderabad" },
  { id: 15, title: "Angular Developer", company: "Microsoft India", skills: "angular typescript javascript html css rxjs", location: "Hyderabad", type: "Full-time", salary: "₹18-28 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Angular%20Developer&location=Hyderabad" },
  { id: 16, title: "Salesforce Developer", company: "Deloitte", skills: "salesforce apex visualforce lightning soql", location: "Hyderabad", type: "Full-time", salary: "₹14-24 LPA", source: "naukri", url: "https://www.naukri.com/salesforce-developer-jobs-in-hyderabad" },
  { id: 17, title: "QA Automation Engineer", company: "Amazon India", skills: "selenium java python testing automation cypress", location: "Hyderabad", type: "Full-time", salary: "₹12-22 LPA", source: "indeed", url: "https://www.indeed.com/jobs?q=QA+Automation&l=Hyderabad" },
  { id: 18, title: "Blockchain Developer", company: "Polygon", skills: "solidity ethereum web3 javascript smart contracts", location: "Hyderabad", type: "Full-time", salary: "₹25-45 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Blockchain%20Developer&location=Hyderabad" },
  
  // Chennai Jobs
  { id: 19, title: "Full Stack Developer", company: "BuildFast", skills: "html css javascript python react node express mongodb", location: "Chennai", type: "Full-time", salary: "₹15-24 LPA", source: "naukri", url: "https://www.naukri.com/full-stack-developer-jobs-in-chennai" },
  { id: 20, title: "Data Analyst", company: "InsightHub", skills: "python sql tableau excel data visualization statistics", location: "Chennai", type: "Full-time", salary: "₹8-15 LPA", source: "indeed", url: "https://www.indeed.com/jobs?q=Data+Analyst&l=Chennai" },
  { id: 21, title: "Cloud Architect", company: "SkyOps", skills: "aws azure gcp terraform docker kubernetes microservices", location: "Chennai", type: "Full-time", salary: "₹28-42 LPA", source: "indeed", url: "https://www.indeed.com/jobs?q=Cloud+Architect&l=Chennai" },
  { id: 22, title: "iOS Developer", company: "Zoho", skills: "swift ios xcode objective-c mobile cocoa", location: "Chennai", type: "Full-time", salary: "₹14-24 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=iOS%20Developer&location=Chennai" },
  { id: 23, title: "Android Developer", company: "Freshworks", skills: "kotlin android java mobile firebase jetpack", location: "Chennai", type: "Full-time", salary: "₹12-22 LPA", source: "naukri", url: "https://www.naukri.com/android-developer-jobs-in-chennai" },
  { id: 24, title: "PHP Developer", company: "Cognizant", skills: "php laravel mysql javascript html css", location: "Chennai", type: "Full-time", salary: "₹8-16 LPA", source: "indeed", url: "https://www.indeed.com/jobs?q=PHP+Developer&l=Chennai" },
  
  // Mumbai Jobs
  { id: 25, title: "Full Stack Developer", company: "PayTM", skills: "react node javascript typescript mongodb postgresql", location: "Mumbai", type: "Full-time", salary: "₹18-28 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Full%20Stack%20Developer&location=Mumbai" },
  { id: 26, title: "Data Engineer", company: "JP Morgan", skills: "python sql spark hadoop airflow aws etl", location: "Mumbai", type: "Full-time", salary: "₹22-35 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Data%20Engineer&location=Mumbai" },
  { id: 27, title: "Business Analyst", company: "HDFC Bank", skills: "sql excel python data analysis business intelligence", location: "Mumbai", type: "Full-time", salary: "₹12-20 LPA", source: "naukri", url: "https://www.naukri.com/business-analyst-jobs-in-mumbai" },
  { id: 28, title: "Product Manager", company: "Razorpay", skills: "product management agile scrum analytics", location: "Mumbai", type: "Full-time", salary: "₹25-40 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Product%20Manager&location=Mumbai" },
  { id: 29, title: "Security Engineer", company: "Barclays", skills: "cybersecurity penetration testing python security", location: "Mumbai", type: "Full-time", salary: "₹18-30 LPA", source: "indeed", url: "https://www.indeed.com/jobs?q=Security+Engineer&l=Mumbai" },
  { id: 30, title: "SAP Consultant", company: "Accenture", skills: "sap abap hana fico mm sd", location: "Mumbai", type: "Full-time", salary: "₹15-28 LPA", source: "naukri", url: "https://www.naukri.com/sap-consultant-jobs-in-mumbai" },
  { id: 31, title: "Vue.js Developer", company: "Dream11", skills: "vue javascript typescript nuxt vuex css", location: "Mumbai", type: "Full-time", salary: "₹16-26 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Vue.js%20Developer&location=Mumbai" },
  
  // Delhi/NCR Jobs
  { id: 32, title: "Software Engineer", company: "Adobe India", skills: "java c++ python algorithms data structures", location: "Delhi", type: "Full-time", salary: "₹20-35 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Software%20Engineer&location=Delhi" },
  { id: 33, title: "Site Reliability Engineer", company: "Zomato", skills: "linux kubernetes docker prometheus grafana python", location: "Delhi", type: "Full-time", salary: "₹22-38 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=SRE&location=Delhi" },
  { id: 34, title: "Machine Learning Engineer", company: "Dunzo", skills: "python tensorflow keras ml sklearn numpy", location: "Delhi", type: "Full-time", salary: "₹18-30 LPA", source: "naukri", url: "https://www.naukri.com/machine-learning-jobs-in-delhi" },
  { id: 35, title: "Technical Lead", company: "HCL", skills: "java spring microservices leadership architecture", location: "Delhi", type: "Full-time", salary: "₹30-45 LPA", source: "indeed", url: "https://www.indeed.com/jobs?q=Technical+Lead&l=Delhi" },
  { id: 36, title: "ETL Developer", company: "Wipro", skills: "sql informatica etl data warehouse python", location: "Delhi", type: "Full-time", salary: "₹12-22 LPA", source: "naukri", url: "https://www.naukri.com/etl-developer-jobs-in-delhi" },
  
  // Pune Jobs
  { id: 37, title: "Go Developer", company: "ThoughtWorks", skills: "golang microservices docker kubernetes rest api", location: "Pune", type: "Full-time", salary: "₹18-30 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Go%20Developer&location=Pune" },
  { id: 38, title: "Scala Developer", company: "Persistent", skills: "scala spark akka functional programming java", location: "Pune", type: "Full-time", salary: "₹16-28 LPA", source: "naukri", url: "https://www.naukri.com/scala-developer-jobs-in-pune" },
  { id: 39, title: "Ruby on Rails Developer", company: "Webklipper", skills: "ruby rails postgresql javascript html css", location: "Pune", type: "Full-time", salary: "₹12-22 LPA", source: "indeed", url: "https://www.indeed.com/jobs?q=Ruby+Developer&l=Pune" },
  { id: 40, title: "Embedded Developer", company: "Synopsys", skills: "c c++ embedded linux rtos microcontroller", location: "Pune", type: "Full-time", salary: "₹14-26 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Embedded%20Developer&location=Pune" },
  { id: 41, title: "ServiceNow Developer", company: "Tech Mahindra", skills: "servicenow javascript itsm itom integration", location: "Pune", type: "Full-time", salary: "₹12-22 LPA", source: "naukri", url: "https://www.naukri.com/servicenow-developer-jobs-in-pune" },
  { id: 42, title: "Power BI Developer", company: "Capgemini", skills: "power bi dax sql data modeling visualization", location: "Pune", type: "Full-time", salary: "₹10-18 LPA", source: "indeed", url: "https://www.indeed.com/jobs?q=Power+BI+Developer&l=Pune" },
  
  // Remote Jobs
  { id: 43, title: "Remote Backend Developer", company: "GitLab", skills: "ruby go python rest api postgres kubernetes", location: "Remote", type: "Full-time", salary: "₹30-50 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Remote%20Backend&location=India" },
  { id: 44, title: "Remote Frontend Developer", company: "Automattic", skills: "react javascript typescript wordpress css", location: "Remote", type: "Full-time", salary: "₹25-45 LPA", source: "indeed", url: "https://www.indeed.com/jobs?q=Remote+Frontend&l=India" },
  { id: 45, title: "Remote DevOps Engineer", company: "Canonical", skills: "linux docker kubernetes terraform ansible aws", location: "Remote", type: "Full-time", salary: "₹28-48 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Remote%20DevOps&location=India" },
  { id: 46, title: "Technical Writer", company: "DigitalOcean", skills: "documentation technical writing markdown api", location: "Remote", type: "Contract", salary: "₹15-25 LPA", source: "naukri", url: "https://www.naukri.com/technical-writer-jobs-remote" },
  
  // More Bangalore Jobs
  { id: 47, title: "Staff Engineer", company: "Uber India", skills: "java python distributed systems architecture", location: "Bangalore", type: "Full-time", salary: "₹45-70 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Staff%20Engineer&location=Bangalore" },
  { id: 48, title: "Computer Vision Engineer", company: "NVIDIA", skills: "python opencv pytorch deep learning cuda", location: "Bangalore", type: "Full-time", salary: "₹30-50 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Computer%20Vision&location=Bangalore" },
  { id: 49, title: "Database Administrator", company: "Oracle India", skills: "sql oracle mysql postgresql performance tuning", location: "Bangalore", type: "Full-time", salary: "₹16-28 LPA", source: "naukri", url: "https://www.naukri.com/dba-jobs-in-bangalore" },
  { id: 50, title: "Flutter Developer", company: "Cred", skills: "flutter dart mobile ios android firebase", location: "Bangalore", type: "Full-time", salary: "₹18-30 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Flutter%20Developer&location=Bangalore" },
  { id: 51, title: "Rust Developer", company: "CloudFlare", skills: "rust systems programming performance networking", location: "Bangalore", type: "Full-time", salary: "₹28-45 LPA", source: "indeed", url: "https://www.indeed.com/jobs?q=Rust+Developer&l=Bangalore" },
  { id: 52, title: "Kubernetes Engineer", company: "Red Hat", skills: "kubernetes openshift docker linux helm", location: "Bangalore", type: "Full-time", salary: "₹22-38 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Kubernetes%20Engineer&location=Bangalore" },
  
  // More Hyderabad Jobs  
  { id: 53, title: "Scrum Master", company: "Qualcomm", skills: "agile scrum jira leadership communication", location: "Hyderabad", type: "Full-time", salary: "₹18-30 LPA", source: "naukri", url: "https://www.naukri.com/scrum-master-jobs-in-hyderabad" },
  { id: 54, title: "Network Engineer", company: "Cisco India", skills: "networking ccna ccnp routing switching firewall", location: "Hyderabad", type: "Full-time", salary: "₹12-22 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Network%20Engineer&location=Hyderabad" },
  { id: 55, title: "Tableau Developer", company: "Deloitte", skills: "tableau sql data visualization python analytics", location: "Hyderabad", type: "Full-time", salary: "₹14-24 LPA", source: "indeed", url: "https://www.indeed.com/jobs?q=Tableau+Developer&l=Hyderabad" },
  
  // Internship Jobs
  { id: 56, title: "Software Engineering Intern", company: "Google India", skills: "python java algorithms data structures", location: "Bangalore", type: "Internship", salary: "₹60-80K/month", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Software%20Intern&location=Bangalore" },
  { id: 57, title: "Data Science Intern", company: "Flipkart", skills: "python machine learning sql data analysis", location: "Bangalore", type: "Internship", salary: "₹50-70K/month", source: "naukri", url: "https://www.naukri.com/data-science-intern-jobs-in-bangalore" },
  { id: 58, title: "Frontend Intern", company: "Razorpay", skills: "react javascript html css", location: "Bangalore", type: "Internship", salary: "₹40-60K/month", source: "indeed", url: "https://www.indeed.com/jobs?q=Frontend+Intern&l=Bangalore" },
  { id: 59, title: "Backend Intern", company: "Swiggy", skills: "python node javascript sql", location: "Hyderabad", type: "Internship", salary: "₹45-65K/month", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Backend%20Intern&location=Hyderabad" },
  { id: 60, title: "ML Research Intern", company: "Microsoft India", skills: "python deep learning pytorch tensorflow", location: "Hyderabad", type: "Internship", salary: "₹70-90K/month", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=ML%20Intern&location=Hyderabad" },
  { id: 61, title: "Web Development Intern", company: "Zoho", skills: "javascript react html css node", location: "Chennai", type: "Internship", salary: "₹35-50K/month", source: "naukri", url: "https://www.naukri.com/web-development-intern-jobs-in-chennai" },
  { id: 62, title: "DevOps Intern", company: "Freshworks", skills: "linux docker kubernetes aws", location: "Chennai", type: "Internship", salary: "₹40-55K/month", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=DevOps%20Intern&location=Chennai" },
  { id: 63, title: "Data Analyst Intern", company: "Cred", skills: "python sql excel data visualization", location: "Bangalore", type: "Internship", salary: "₹45-60K/month", source: "indeed", url: "https://www.indeed.com/jobs?q=Data+Analyst+Intern&l=Bangalore" },
  
  // Part-time Jobs
  { id: 64, title: "Part-time Web Developer", company: "StartupX", skills: "react javascript html css", location: "Remote", type: "Part-time", salary: "₹30-50K/month", source: "naukri", url: "https://www.naukri.com/part-time-developer-jobs-remote" },
  { id: 65, title: "Part-time Python Developer", company: "FreelanceHub", skills: "python django flask api", location: "Remote", type: "Part-time", salary: "₹35-55K/month", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Part%20Time%20Python" },
  { id: 66, title: "Part-time Content Writer", company: "TechBlog", skills: "technical writing documentation coding", location: "Remote", type: "Part-time", salary: "₹20-35K/month", source: "indeed", url: "https://www.indeed.com/jobs?q=Part+Time+Technical+Writer" },
  { id: 67, title: "Part-time Data Entry", company: "DataCorp", skills: "excel data entry typing", location: "Mumbai", type: "Part-time", salary: "₹15-25K/month", source: "naukri", url: "https://www.naukri.com/part-time-data-entry-jobs-in-mumbai" },
  
  // Junior/Associate Level Jobs  
  { id: 68, title: "Junior Software Developer", company: "TCS", skills: "java python javascript sql", location: "Bangalore", type: "Full-time", salary: "₹4-7 LPA", source: "naukri", url: "https://www.naukri.com/junior-developer-jobs-in-bangalore" },
  { id: 69, title: "Associate Data Analyst", company: "Infosys", skills: "sql python excel data analysis", location: "Hyderabad", type: "Full-time", salary: "₹5-8 LPA", source: "linkedin", url: "https://www.linkedin.com/jobs/search/?keywords=Associate%20Data%20Analyst&location=Hyderabad" },
  { id: 70, title: "Junior Frontend Developer", company: "Wipro", skills: "html css javascript react", location: "Chennai", type: "Full-time", salary: "₹4-6 LPA", source: "naukri", url: "https://www.naukri.com/junior-frontend-jobs-in-chennai" },
  { id: 71, title: "Junior DevOps Engineer", company: "HCL", skills: "linux docker aws ci cd", location: "Delhi", type: "Full-time", salary: "₹5-8 LPA", source: "indeed", url: "https://www.indeed.com/jobs?q=Junior+DevOps&l=Delhi" },
  { id: 72, title: "Associate Software Engineer", company: "Cognizant", skills: "java python sql algorithms", location: "Pune", type: "Full-time", salary: "₹4-7 LPA", source: "naukri", url: "https://www.naukri.com/associate-software-engineer-jobs-in-pune" },
];

const LOCATIONS = [...new Set(JOBS.map((j) => j.location))].sort();

/* ---------------- UTILS ---------------- */
function tokenize(text) {
  return text.toLowerCase().split(/\s+/).filter(Boolean);
}

function computeTFIDF(docs) {
  const N = docs.length;
  const df = {};
  const tokenized = docs.map(tokenize);

  tokenized.forEach((tokens) => {
    const seen = new Set();
    tokens.forEach((t) => {
      if (!seen.has(t)) {
        df[t] = (df[t] || 0) + 1;
        seen.add(t);
      }
    });
  });

  return tokenized.map((tokens) => {
    const tf = {};
    tokens.forEach((t) => (tf[t] = (tf[t] || 0) + 1));

    const vec = {};
    Object.keys(tf).forEach((t) => {
      vec[t] = (tf[t] / tokens.length) * Math.log(N / (df[t] || 1));
    });

    return vec;
  });
}

function cosineSim(a, b) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let dot = 0, magA = 0, magB = 0;

  keys.forEach((k) => {
    const va = a[k] || 0;
    const vb = b[k] || 0;
    dot += va * vb;
    magA += va * va;
    magB += vb * vb;
  });

  return magA && magB ? dot / (Math.sqrt(magA) * Math.sqrt(magB)) : 0;
}

/* ---------------- API ---------------- */

app.get("/", (req, res) => {
  res.json({
    status: "Job Recommender API is running",
    endpoint: "POST /api/jobs",
    totalJobs: JOBS.length,
    locations: [...new Set(JOBS.map(j => j.location))],
    jobTypes: [...new Set(JOBS.map(j => j.type))],
    sampleRequest: {
      skills: ["python", "react"],
      location: "Bangalore",
      experienceLevel: "Fresher",
      jobType: "Full-time",
      distance: "Any"
    },
    sampleResponse: {
      results: [
        {
          job: {
            id: 1,
            title: "Data Scientist",
            company: "AnalyticsPro",
            skills: "python machine learning data analysis",
            location: "Bangalore",
            type: "Full-time",
            salary: "₹18-28 LPA",
            source: "linkedin",
            url: "https://linkedin.com/..."
          },
          score: 0.85
        }
      ],
      suggestions: [],
      suggestedRole: "Data Analyst",
      totalFound: 10
    }
  });
});

/**
 * POST /api/jobs
 * body: { skills: ["python", "react"], location: "Bangalore", experienceLevel: "Fresher", jobType: "Full-time", distance: "Any" }
 */
app.post("/api/jobs", async (req, res) => {
  try {
    const { skills, location, experienceLevel, jobType, distance } = req.body;

    if (!skills || skills.length === 0) {
      return res.status(400).json({ error: "Skills required" });
    }

    const userSkillStr = skills.join(" ");
    const suggestedRole = suggestJobRole(skills);

    // Try to fetch jobs from JSearch API
    let apiJobs = [];
    const rawApiJobs = await fetchJobsFromAPI(suggestedRole, location, 5);
    
    if (rawApiJobs && rawApiJobs.length > 0) {
      apiJobs = rawApiJobs.map((job, index) => ({
        job: {
          id: `api-${index}`,
          title: job.job_title || "Software Developer",
          company: job.employer_name || "Company",
          skills: (job.job_required_skills || []).join(" ") || userSkillStr,
          location: job.job_city || job.job_country || location,
          type: job.job_employment_type || "Full-time",
          salary: job.job_min_salary && job.job_max_salary 
            ? `${job.job_salary_currency || '$'}${job.job_min_salary}-${job.job_max_salary}` 
            : "Competitive",
          source: job.job_publisher?.toLowerCase().includes("linkedin") ? "linkedin" 
                : job.job_publisher?.toLowerCase().includes("indeed") ? "indeed" 
                : "naukri",
          url: job.job_apply_link || job.job_google_link || "#",
          description: job.job_description?.substring(0, 200) || "",
          posted: job.job_posted_at_datetime_utc || null,
        },
        score: 0.85 - (index * 0.02), // Decreasing relevance score
      }));

      // Filter API jobs by job type if specified
      if (jobType && jobType !== "All") {
        apiJobs = apiJobs.filter(
          (item) => item.job.type.toLowerCase().includes(jobType.toLowerCase())
        );
      }
    }

    // Filter static jobs by location and job type
    let filtered = JOBS.filter(
      (job) => job.location.toLowerCase() === location.toLowerCase()
    );

    // Special handling for "Remote" job type - include remote location jobs
    if (jobType === "Remote") {
      const remoteJobs = JOBS.filter(job => job.location.toLowerCase() === "remote");
      filtered = [...filtered, ...remoteJobs];
      // Remove duplicates
      filtered = filtered.filter((job, index, self) => 
        index === self.findIndex(j => j.id === job.id)
      );
    } else if (jobType && jobType !== "All" && jobType !== "") {
      // Apply job type filter if specified (and it's not Remote)
      const typeFiltered = filtered.filter(
        (job) => job.type.toLowerCase() === jobType.toLowerCase()
      );
      // Only apply filter if we get results, otherwise keep all
      if (typeFiltered.length > 0) {
        filtered = typeFiltered;
      }
    }

    // Apply experience level filter (Fresher = entry-level jobs, Internship type)
    if (experienceLevel && experienceLevel !== "All" && experienceLevel !== "") {
      if (experienceLevel === "Fresher") {
        const fresherFiltered = filtered.filter(
          (job) => job.type === "Internship" || job.title.toLowerCase().includes("junior") || job.title.toLowerCase().includes("associate")
        );
        // Only apply if we get results
        if (fresherFiltered.length > 0) {
          filtered = fresherFiltered;
        }
      }
    }

    // Calculate scores for static jobs
    let staticResults = [];
    if (filtered.length > 0) {
      const allDocs = [...filtered.map((j) => j.skills), userSkillStr];
      const vectors = computeTFIDF(allDocs);
      const userVec = vectors[vectors.length - 1];

      staticResults = filtered.map((job, i) => ({
        job,
        score: cosineSim(userVec, vectors[i]),
      }));
      staticResults.sort((a, b) => b.score - a.score);
      staticResults = staticResults.slice(0, 10);
    }

    // Combine API jobs (first) with static jobs
    const results = [...apiJobs, ...staticResults].slice(0, 50);

    // Get suggestions from other locations (static only)
    const otherJobs = JOBS.filter(
      (job) => job.location.toLowerCase() !== location.toLowerCase()
    );

    let suggestions = [];
    if (otherJobs.length > 0) {
      const allOtherDocs = [...otherJobs.map((j) => j.skills), userSkillStr];
      const otherVectors = computeTFIDF(allOtherDocs);
      const otherUserVec = otherVectors[otherVectors.length - 1];

      suggestions = otherJobs.map((job, i) => ({
        job,
        score: cosineSim(otherUserVec, otherVectors[i]),
      }));
      suggestions.sort((a, b) => b.score - a.score);
      suggestions = suggestions.filter((s) => s.score > 0).slice(0, 5);
    }

    res.json({ 
      results, 
      suggestions,
      suggestedRole,
      totalFound: results.length
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = app;