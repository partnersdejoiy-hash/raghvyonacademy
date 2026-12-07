// NCERT textbooks by class for the 2026-27 session (English medium names). We do not host the PDFs:
// NCERT forbids other sites hosting its books, so every card sends the student to NCERT's own free download page.
export const NCERT_URL = 'https://ncert.nic.in/textbook.php';
export const EPATHSHALA_URL = 'https://epathshala.nic.in/';

type Shelf = [subject: string, books: string[]][];
const PRIMARY_NEW: Shelf = [['English', ['Santoor']], ['Hindi', ['Veena']], ['Mathematics', ['Maths Mela']], ['EVS', ['Our Wondrous World']]];
const MIDDLE: Shelf = [
  ['English', ['Poorvi']], ['Hindi', ['Malhar']], ['Mathematics', ['Ganita Prakash']], ['Science', ['Curiosity']],
  ['Social Science', ['Exploring Society: India and Beyond']], ['Sanskrit', ['Deepakam']],
];

export const NCERT_BOOKS: Record<number, Shelf> = {
  1: [['English', ['Mridang']], ['Hindi', ['Sarangi']], ['Mathematics', ['Joyful Mathematics']]],
  2: [['English', ['Mridang']], ['Hindi', ['Sarangi']], ['Mathematics', ['Joyful Mathematics']]],
  3: PRIMARY_NEW, 4: PRIMARY_NEW, 5: PRIMARY_NEW,
  6: MIDDLE, 7: MIDDLE, 8: MIDDLE,
  9: [
    ['English', ['Kaveri']], ['Hindi', ['Ganga']], ['Mathematics', ['Ganita Manjari']], ['Science', ['Exploration']],
    ['Social Science', ['Understanding Society: India and Beyond']], ['Sanskrit', ['Sharada']],
  ],
  10: [
    ['Mathematics', ['Mathematics']], ['Science', ['Science']],
    ['English', ['First Flight', 'Footprints without Feet']], ['Hindi', ['Kshitij 2', 'Kritika 2', 'Sparsh 2', 'Sanchayan 2']],
    ['Social Science', ['India and the Contemporary World II (History)', 'Contemporary India II (Geography)', 'Democratic Politics II', 'Understanding Economic Development']],
  ],
  11: [
    ['Physics', ['Physics Part I', 'Physics Part II']], ['Chemistry', ['Chemistry Part I', 'Chemistry Part II']], ['Biology', ['Biology']], ['Mathematics', ['Mathematics']],
    ['English', ['Hornbill', 'Snapshots']], ['Hindi', ['Aroh', 'Vitan']],
    ['Accountancy', ['Financial Accounting Part I', 'Financial Accounting Part II']], ['Business Studies', ['Business Studies']],
    ['Economics', ['Indian Economic Development', 'Statistics for Economics']],
    ['History', ['Themes in World History']], ['Geography', ['Fundamentals of Physical Geography', 'India: Physical Environment']],
    ['Political Science', ['Indian Constitution at Work', 'Political Theory']], ['Computer Science', ['Computer Science']],
  ],
  12: [
    ['Physics', ['Physics Part I', 'Physics Part II']], ['Chemistry', ['Chemistry Part I', 'Chemistry Part II']], ['Biology', ['Biology']], ['Mathematics', ['Mathematics Part I', 'Mathematics Part II']],
    ['English', ['Flamingo', 'Vistas']], ['Hindi', ['Aroh 2', 'Vitan 2']],
    ['Accountancy', ['Accountancy Part I', 'Accountancy Part II']], ['Business Studies', ['Business Studies Part I', 'Business Studies Part II']],
    ['Economics', ['Introductory Microeconomics', 'Introductory Macroeconomics']],
    ['History', ['Themes in Indian History I', 'Themes in Indian History II', 'Themes in Indian History III']],
    ['Geography', ['Fundamentals of Human Geography', 'India: People and Economy']],
    ['Political Science', ['Contemporary World Politics', 'Politics in India since Independence']], ['Computer Science', ['Computer Science']],
  ],
};

/** Classes whose books changed under the new curriculum, so a student with an old copy knows to check. */
export const NEW_BOOKS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]);
