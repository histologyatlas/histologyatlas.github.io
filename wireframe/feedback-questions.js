// The student survey (Dr. Maykovich, Dec 24, 2026), in his words. Read by the form (feedback.js) and the staff page
// (admin/feedback.html). Answers are saved under the id, and an optional comment under the id + '_note'; never reuse an id for a new question.
window.ATLAS_SURVEY = {
  intro: 'Please answer based on your experience using the atlas. Your feedback will help improve its usability, functionality, and educational effectiveness.',
  scale: ['Strongly disagree', 'Disagree', 'Neither agree nor disagree', 'Agree', 'Strongly agree'],
  questions: [
    { id: 'nav', title: 'Navigation and organization', q: 'I could easily find the tissues, organs, and histological structures I was looking for.' },
    { id: 'layout', title: 'Interface and layout', q: 'The layout and organization of information made it easy to understand and use the atlas.' },
    { id: 'image', title: 'Image quality and magnification', q: 'The images provided sufficient resolution and magnification to examine and identify important histological features.',
      note: 'Were any images difficult to interpret, too small, or lacking sufficient detail?' },
    { id: 'labels', title: 'Image annotation and labeling', q: 'The labels and annotations effectively helped me identify and distinguish important histological structures.',
      note: 'Were labels clear and appropriately placed? Were there structures that needed additional labeling?' },
    { id: 'interactive', title: 'Interactive features', q: 'The interactive features (e.g., selecting individual cells, exploring structures, and viewing annotations) functioned as expected and enhanced my learning experience.',
      note: 'Which interactive features worked well? Which were confusing, unnecessary, or could be improved?' },
    { id: 'content', title: 'Content organization and completeness', q: 'The atlas included the tissues, structures, and cellular details I needed to understand the histology of each organ system.',
      note: 'What tissues, structures, or cellular features should be added or expanded?' },
    { id: 'explain', title: 'Explanatory content', q: 'The descriptions and accompanying explanations provided enough information to understand the function and significance of the structures being examined.',
      note: 'Was information missing, unclear, or unnecessarily detailed?' },
    { id: 'learning', title: 'Learning and knowledge application', q: 'The atlas helped me develop the ability to recognize and distinguish histological structures in unfamiliar images.',
      note: 'What additional features would help you practice histological identification?' },
    { id: 'technical', title: 'Technical performance', q: 'The atlas loaded efficiently and functioned reliably without technical issues that interrupted my studying.',
      note: 'Did you experience any problems with loading, responsiveness, image display, or compatibility with your device?' },
    { id: 'use', title: 'Overall utility and future use', q: 'I would use this atlas as a primary supplemental resource when preparing for histology examinations and laboratory activities.',
      note: 'What is the most important change that would make you more likely to use this atlas regularly?' },
    { id: 'missing', title: 'Additional feedback', text: true, q: 'What is one feature, tool, or resource currently missing from the atlas that you believe would substantially improve your learning experience?' }
  ]
};
