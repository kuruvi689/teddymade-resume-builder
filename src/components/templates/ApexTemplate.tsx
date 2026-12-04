import React from 'react';
import { ResumeData } from '../../types';

interface TemplateProps {
  data: ResumeData;
  onItemClick?: (item: { title: string; subtitle?: string; content: string; type: 'project' | 'certification' | 'experience' | 'education' | 'custom'; link?: string }) => void;
}

export const ApexTemplate: React.FC<TemplateProps> = ({ data, onItemClick }) => {
  return (
    <div className="bg-white text-[#1a1a1a] p-12 font-serif min-h-[1123px] w-full max-w-[794px] mx-auto shadow-lg" id="resume-preview">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-[22pt] font-bold uppercase tracking-tight">{data.name || 'Your Name'}</h1>
        <p className="text-[10.5pt] italic mt-1">{data.title || 'Professional Title'}</p>
        <div className="text-[9pt] mt-2 flex justify-center gap-2 flex-wrap">
          <span>{data.phone}</span>
          {data.email && <span>· {data.email}</span>}
          {data.address && <span>· {data.address}</span>}
          {data.linkedin && <span>· {data.linkedin}</span>}
          {data.github && <span>· {data.github}</span>}
        </div>
      </div>

      <div className="border-b-2 border-black mb-6"></div>

      {/* Profile */}
      {data.about && (
        <section className="mb-6">
          <h2 className="text-[9.5pt] font-bold uppercase border-b-[1.5px] border-black mb-2">Profile</h2>
          <p className="text-[10pt] leading-relaxed">{data.about}</p>
        </section>
      )}

      {(data.sectionOrder || ['education', 'experience', 'projects', 'certifications', 'awards']).map(section => {
        switch (section) {
          case 'education':
            return data.education && data.education.length > 0 && (
              <section key="education" className="mb-6">
                <h2 className="text-[9.5pt] font-bold uppercase border-b-[1.5px] border-black mb-2">Education</h2>
                {data.education.map((edu, idx) => (
                  <div 
                    key={idx} 
                    className={`mb-3 ${onItemClick ? 'cursor-pointer hover:bg-gray-50 transition-colors p-1 -m-1 rounded' : ''}`}
                    onClick={() => onItemClick?.({
                      title: edu.degree,
                      subtitle: edu.institution,
                      content: edu.grade,
                      type: 'education'
                    })}
                  >
                    <div className="flex justify-between font-bold text-[10pt]">
                      <span>{edu.degree}</span>
                      <span>{edu.year}</span>
                    </div>
                    <div className="flex justify-between text-[10pt]">
                      <span>{edu.institution}</span>
                      <span>{edu.grade}</span>
                    </div>
                  </div>
                ))}
              </section>
            );
          case 'experience':
            return data.experience && data.experience.length > 0 && (
              <section key="experience" className="mb-6">
                <h2 className="text-[9.5pt] font-bold uppercase border-b-[1.5px] border-black mb-2">Experience</h2>
                {data.experience.map((exp, idx) => (
                  <div 
                    key={idx} 
                    className={`mb-4 ${onItemClick ? 'cursor-pointer hover:bg-gray-50 transition-colors p-1 -m-1 rounded' : ''}`}
                    onClick={() => onItemClick?.({
                      title: exp.title,
                      subtitle: exp.company,
                      content: exp.bullets,
                      type: 'experience'
                    })}
                  >
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="font-bold text-[10pt]">{exp.title} · {exp.company}</span>
                      <span className="italic text-[9pt]">{exp.duration}</span>
                    </div>
                    <ul className="list-disc list-inside text-[10pt] space-y-1">
                      {exp.bullets.split('\n').filter(b => b.trim()).map((bullet, bIdx) => (
                        <li key={bIdx} className="pl-1">{bullet.replace(/^•\s*/, '')}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>
            );
          case 'projects':
            return data.projects && data.projects.length > 0 && (
              <section key="projects" className="mb-6">
                <h2 className="text-[9.5pt] font-bold uppercase border-b-[1.5px] border-black mb-2">Projects</h2>
                {data.projects.map((proj, idx) => (
                  <div 
                    key={idx} 
                    className={`mb-3 ${onItemClick ? 'cursor-pointer hover:bg-gray-50 transition-colors p-1 -m-1 rounded' : ''}`}
                    onClick={() => onItemClick?.({
                      title: proj.name,
                      subtitle: proj.tech,
                      content: proj.description,
                      type: 'project'
                    })}
                  >
                    <p className="font-bold text-[10pt]">{proj.name} — {proj.tech}</p>
                    <p className="text-[10pt]">{proj.description}</p>
                  </div>
                ))}
              </section>
            );
          case 'certifications':
            return data.certifications && data.certifications.length > 0 && (
              <section key="certifications" className="mb-6">
                <h2 className="text-[9.5pt] font-bold uppercase border-b-[1.5px] border-black mb-2">Certifications</h2>
                {data.certifications.map((cert, idx) => (
                  <div 
                    key={idx} 
                    className={`mb-2 ${onItemClick ? 'cursor-pointer hover:bg-gray-50 transition-colors p-1 -m-1 rounded' : ''}`}
                    onClick={() => onItemClick?.({
                      title: cert.name,
                      subtitle: cert.issuer,
                      content: cert.description,
                      type: 'certification'
                    })}
                  >
                    <p className="font-bold text-[10pt]">{cert.name}</p>
                    <p className="text-[10pt]">{cert.issuer} · {cert.description}</p>
                  </div>
                ))}
              </section>
            );
          case 'awards':
            return data.awards && data.awards.length > 0 && (
              <section key="awards" className="mb-6">
                <h2 className="text-[9.5pt] font-bold uppercase border-b-[1.5px] border-black mb-2">Awards</h2>
                {data.awards.map((award, idx) => (
                  <div key={idx} className="mb-2">
                    <div className="flex justify-between font-bold text-[10pt]">
                      <span>{award.name}</span>
                      <span>{award.date}</span>
                    </div>
                    <p className="text-[10pt]">{award.organization}</p>
                  </div>
                ))}
              </section>
            );
          default:
            return null;
        }
      })}

      {/* Custom Sections */}
      {data.customSections && data.customSections.length > 0 && data.customSections.map((section, idx) => (
        <section key={idx} className="mb-6">
          <h2 className="text-[9.5pt] font-bold uppercase border-b-[1.5px] border-black mb-2">{section.title}</h2>
          <div 
            className={`${onItemClick ? 'cursor-pointer hover:bg-gray-50 transition-colors p-1 -m-1 rounded' : ''}`}
            onClick={() => onItemClick?.({
              title: section.title,
              content: section.content,
              type: 'custom'
            })}
          >
            <ul className="list-disc list-inside text-[10pt] space-y-1">
              {section.content.split('\n').filter(b => b.trim()).map((bullet, bIdx) => (
                <li key={bIdx} className="pl-1">{bullet.replace(/^•\s*/, '')}</li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {/* Skills */}
      <section className="mb-6">
        <h2 className="text-[9.5pt] font-bold uppercase border-b-[1.5px] border-black mb-2">Skills & Languages</h2>
        <div className="text-[10pt] space-y-1">
          {data.technical_skills && <p><span className="font-bold">Technical:</span> {data.technical_skills}</p>}
          {data.soft_skills && <p><span className="font-bold">Professional:</span> {data.soft_skills}</p>}
          {data.languages && <p><span className="font-bold">Languages:</span> {data.languages}</p>}
        </div>
      </section>

      {/* Activities */}
      {data.activities && (
        <section className="mb-6">
          <h2 className="text-[9.5pt] font-bold uppercase border-b-[1.5px] border-black mb-2">Activities</h2>
          <ul className="list-disc list-inside text-[10pt] space-y-1">
            {data.activities.split('\n').filter(a => a.trim()).map((activity, idx) => (
              <li key={idx} className="pl-1">{activity.replace(/^•\s*/, '')}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Declaration */}
      {data.declaration && (
        <section className="mt-8 pt-4 border-t border-black">
          <h2 className="text-[9.5pt] font-bold uppercase mb-2">Declaration</h2>
          <p className="text-[10pt] italic leading-relaxed">
            {data.declaration}
          </p>
          <div className="mt-8 flex justify-between items-end">
            <div className="text-[9pt]">
              <p>Date: ________________</p>
              <p>Place: ________________</p>
            </div>
            <div className="text-center">
              <div className="w-40 border-b border-black mb-1"></div>
              <p className="text-[10pt] font-bold">({data.name})</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
