import { useNavigate } from 'react-router';
import Header2 from './Header';
import Footer2 from './Footer';

// Reusable Certification Card Component
const CertCard = ({ title, iconText, to, subtitle, buttonText = "Get Certified" }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={to ? () => navigate(to) : undefined}
      role={to ? "link" : undefined}
      tabIndex={to ? 0 : undefined}
      onKeyDown={
        to
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate(to);
              }
            }
          : undefined
      }
      className={`relative border border-gray-200 rounded-xl p-8 bg-white overflow-hidden group hover:shadow-md transition-shadow ${
        to ? "cursor-pointer hover:border-blue-400" : ""
      }`}
    >
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-2">
          <h3 className="text-xl font-bold text-gray-800">{title}</h3>
          <span className="text-gray-400 cursor-help">ⓘ</span>
        </div>
        {subtitle ? (
          <p className="text-xs text-gray-500 mb-6">{subtitle}</p>
        ) : (
          <div className="mb-8" />
        )}
        <button
          type="button"
          onClick={(e) => {
            if (to) {
              e.stopPropagation();
              navigate(to);
            }
          }}
          className={`border-2 border-gray-800 text-gray-800 font-bold py-2 px-6 rounded transition-colors cursor-pointer ${
            to ? "group-hover:bg-gray-800 group-hover:text-white hover:bg-gray-800 hover:text-white" : "hover:bg-gray-50"
          }`}
        >
          {buttonText}
        </button>
      </div>

      {/* Background Watermark Icon */}
      <div className="absolute bottom-[-10px] right-4 opacity-10 select-none pointer-events-none">
        <span className="text-8xl font-black italic text-gray-400">{iconText}</span>
      </div>
    </div>
  );
};

const CertifyPage = () => {
  const roleCerts = [
    { title: "Frontend Developer (React)", iconText: "R" },
    { title: "Software Engineer", iconText: "</>" },
    { title: "Software Engineer Intern", iconText: "SE" },
  ];

  const skillCerts = [
    {
      title: "C++ Programming (Complete Course)",
      iconText: "C++",
      to: "/certify/learn/cpp-programming",
      subtitle: "12 Modules • 51 Examples • 138 MCQs • 68 Concept Qs • 86 Coding Qs",
      buttonText: "Open Course & Get Certified",
    },
    { title: "Angular (Basic)", iconText: "A" },
    { title: "Angular (Intermediate)", iconText: "A" },
    { title: "C# (Basic)", iconText: "C#" },
    { title: "Go (Intermediate)", iconText: "GO" },
    { title: "Go (Basic)", iconText: "GO" },
    { title: "Java (Basic)", iconText: "J" },
    { title: "JavaScript (Intermediate)", iconText: "JS" },
    { title: "JavaScript (Basic)", iconText: "JS" },
    { title: "Node.js (Intermediate)", iconText: "JS" },
    { title: "Problem Solving (Basic)", iconText: "[]" },
    { title: "Problem Solving (Intermediate)", iconText: "[]" },
    { title: "Python (Basic)", iconText: "Py" },
    { title: "React (Basic)", iconText: "R" },
    { title: "SQL (Advanced)", iconText: "SQL" },
  ];

  return (
    <div className="min-h-screen bg-white font-sans">
        <Header2></Header2>
      {/* 1. Header Tab */}
      <div className="border-b border-gray-200 px-12 py-4">
        <span className="text-sm font-semibold text-gray-500">Certification Tests</span>
        <h1 className="text-3xl font-bold mt-2">Get Certified</h1>
      </div>

      {/* 2. Hero Blue Banner */}
      <section className="bg-[#0e4890] text-white py-12 px-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h2 className="text-xl font-bold mb-4">Stand out from the crowd</h2>
          <p className="text-sm text-blue-100 leading-relaxed">
            Get certified in technical skills by taking the HackerRank Certification Test
          </p>
        </div>
        <div>
          <h2 className="text-xl font-bold mb-4">Standardised Assessment</h2>
          <p className="text-sm text-blue-100 leading-relaxed">
            Assessments are organised around specific skills and are carefully curated based on years of recruiting data from 2000+ companies
          </p>
        </div>
        <div>
          <h2 className="text-xl font-bold mb-4">Enrich your profile</h2>
          <p className="text-sm text-blue-100 leading-relaxed">
            Upon successfully clearing an assessment, you can promote yourself using the HackerRank certificate to peers and employers
          </p>
        </div>
      </section>

      {/* 3. Role Certifications Section */}
      <main className="px-12 py-10 bg-gray-50">
        <div className="mb-12">
          <h2 className="text-xl font-bold mb-8">Get Your Roles Certified</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {roleCerts.map((cert, i) => (
              <CertCard key={i} title={cert.title} iconText={cert.iconText} />
            ))}
          </div>
        </div>

        {/* 4. Skill Certifications Section */}
        <div>
          <h2 className="text-xl font-bold mb-8">Get Your Skills Certified</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {skillCerts.map((cert, i) => (
              <CertCard
                key={i}
                title={cert.title}
                iconText={cert.iconText}
                to={cert.to}
                subtitle={cert.subtitle}
                buttonText={cert.buttonText}
              />
            ))}
          </div>
        </div>
      </main>
      <Footer2></Footer2>
    </div>
  );
};

export default CertifyPage;