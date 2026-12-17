export type SiteContentType = typeof siteContent & {
  course: {
    originalPrice?: number;
    name: string;
    price: number;
    showPriceInCta: boolean;
  }
};

export const siteContent = {
  course: {
    name: "Digital Marketing Master Class",
    price: 99,
    showPriceInCta: true
  },
  hero: {
    duration: "1.30 hrs",
    eyebrow: "Live · 1.30 hrs · ₹99/-",
    headline: "Digital Marketing Master Class",
    subheadline: "तुमच्या करिअरला फक्त दिशाच नाही तर वेग द्या",
    cta: "Book Your Seat",
  },
  qualifierGrid: {
    heading: "हा कोर्स तुमच्यासाठी का आहे",
    bullets: [
      "आजच्या काळातील In-Demand Digital Skills शिकण्यासाठी",
      "AI Tools चा Practical वापर शिकण्यासाठी",
      "Internship, Freelancing आणि Job च्या संधी वाढवण्यासाठी",
      "Live Projects वर काम करून Real Experience मिळवण्यासाठी",
      "Resume आणि Portfolio मजबूत करण्यासाठी",
      "Industry Ready बनून आत्मविश्वासाने Career सुरू करण्यासाठी",
    ],
  },
  registrationHook: {
    text: "कॉलेज व नोकरी करता करता Extra इन्कम मिळवण्यासाठी आताच Register करा. कोणत्याही वयामध्ये करिअरची संधी... कोणताही मोठा निर्णय घेण्याआधी स्वतःला समजून घेण्याची संधी तुम्हाला याठिकाणी मिळते. Personal Development आणि नव्या पिढी सोबत काम करण्याची संधी तसेच Live Projects वर Real World Experience कोर्स चालू असतानाच तुम्हाला याठिकाणी मिळतील",
  },
  syllabus: {
    heading: "What you will get\nया 1-Day Webinar मधून काय?",
    sessions: [
      { id: 1, title: "Digital Marketing Fundamentals & Career Opportunities" },
      { id: 2, title: "Social Media Organic Growth & Content Strategy" },
      { id: 3, title: "Meta (Facebook & Instagram) & Google Ads Blueprint" },
      { id: 4, title: "SEO & AI Tools for Practical Marketing Workflows" },
      { id: 5, title: "Copywriting, Landing Pages & Analytics Basics" },
      { id: 6, title: "Freelancing, Internships & Client Acquisition Roadmap" },
      { id: 7, title: "Live Q&A, Step-by-Step Action Plan & Certification" },
    ],
  },
  audience: {
    heading: "Who This Is For",
    segments: [
      { title: "College Students", description: "Build real skills before you graduate." },
      { title: "Working Professionals", description: "Upskill or build a side income." },
      { title: "Aspiring Freelancers", description: "Learn how to get clients and deliver results." },
    ],
  },
  proof: {
    mainStat: "[PLACEHOLDER: X+ Students Trained]",
    testimonials: [
      {
        id: 1,
        name: "[PLACEHOLDER: Name 1]",
        quote: "[PLACEHOLDER: real student testimonial]",
        image: "https://placehold.co/100x100?text=Student+1",
      },
      {
        id: 2,
        name: "[PLACEHOLDER: Name 2]",
        quote: "[PLACEHOLDER: real student testimonial]",
        image: "https://placehold.co/100x100?text=Student+2",
      },
      {
        id: 3,
        name: "[PLACEHOLDER: Name 3]",
        quote: "[PLACEHOLDER: real student testimonial]",
        image: "https://placehold.co/100x100?text=Student+3",
      },
    ],
  },
  mentor: {
    heading: "Know Your Mentors",
    list: [
      {
        name: "Vikrant Nalawade",
        bio: "[PLACEHOLDER: 2-3 line mentor 1 bio goes here. Highlight industry experience and achievements.]",
        image: "/vikrant1.jpeg",
        stats: [
          { icon: "briefcase", label: "[PLACEHOLDER: X+ Years Experience]" },
          { icon: "award", label: "[PLACEHOLDER: X+ Crores Ad Spend]" },
          { icon: "users", label: "[PLACEHOLDER: X+ Students Mentored]" },
        ],
      },
      {
        name: "Omkar Potphode",
        bio: "[PLACEHOLDER: 2-3 line mentor 2 bio goes here. Highlight industry experience and achievements.]",
        image: "/omkar.jpg",
        stats: [
          { icon: "briefcase", label: "[PLACEHOLDER: X+ Years Experience]" },
          { icon: "award", label: "[PLACEHOLDER: X+ Crores Ad Spend]" },
          { icon: "users", label: "[PLACEHOLDER: X+ Students Mentored]" },
        ],
      }
    ]
  },
  bonuses: {
    heading: "Special Bonuses",
    items: [
      { name: "[PLACEHOLDER: Bonus 1 Name]", value: "₹X,XXX" },
      { name: "[PLACEHOLDER: Bonus 2 Name]", value: "₹X,XXX" },
      { name: "[PLACEHOLDER: Bonus 3 Name]", value: "₹X,XXX" },
    ],
    totalValue: "₹XX,XXX",
  },
  certificate: {
    heading: "Get Certified",
    description: "Earn a certificate upon completion.",
    issuer: "Do Originals",
    image: "/certificate.png",
  },
  faq: {
    heading: "Frequently Asked Questions",
    questions: [
      { q: "Is the webinar live or recorded?", a: "This is a 100% LIVE, interactive 1-day webinar. You will get real-time guidance from the mentors and can ask your questions directly during the session." },
      { q: "When is the webinar scheduled?", a: "The webinar will be live on 26th December 2026 (1.30 hrs session) during evening hours so that working professionals and college students can easily attend." },
      { q: "Who is this webinar for?", a: "It is designed for college students, working professionals looking to upskill or build a side income, and aspiring freelancers who want to learn practical digital marketing skills." },
      { q: "Is this webinar beginner-friendly?", a: "Yes, absolutely! We start from the core fundamentals and walk through practical, real-world strategies including AI tools, social media growth, ads, and freelancing—no prior marketing background required." },
      { q: "Do I get a certificate?", a: "Yes. After attending and completing the 1-day live webinar, you will receive a completion certificate issued by Do Originals." },
      { q: "How will I receive the webinar joining link?", a: "Once you complete your ₹99 registration, our team will contact you on your registered phone number and email with the confirmation and live joining details." },
      { q: "Do I need any paid software or special setup?", a: "No paid software is required. We demonstrate concepts using free and accessible tools—you only need a laptop or smartphone with a stable internet connection." },
      { q: "How can I contact support if I have questions?", a: "You can message us on WhatsApp or call us at +91 98679 04334 for any queries about the webinar or registration." },
    ],
  },
  finalCta: {
    heading: "तुमचा करिअरचा प्रवास सुरू करा.",
    subheading: "Limited Seats · Live Cohort",
    cta: "Book Your Seat",
  },
};
