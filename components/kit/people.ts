/** Demo people. Photos are free-licence Unsplash portraits, cropped to the face and stored in /public/avatars. */
export interface Person { name: string; role: string; photo: string }
const P = (n: number, name: string, role: string): Person => ({ name, role, photo: `/avatars/${String(n).padStart(2, '0')}.webp` });
export const PEOPLE: Person[] = [
  P(1, 'Iris Lind', 'Product designer'), P(2, 'Peter Hale', 'Finance lead'), P(3, 'Sofia Reyes', 'Customer success'), P(4, 'Daniel Weiss', 'Engineering manager'),
  P(5, 'Luca Romano', 'Brand designer'), P(6, 'Kai Santos', 'Sales'), P(7, 'Ines Duarte', 'Research'), P(8, 'Owen Clarke', 'Legal counsel'),
  P(9, 'Omar Haddad', 'Frontend engineer'), P(10, 'Marcus Bell', 'Operations'), P(11, 'Lena Ortiz', 'Design lead'), P(12, 'Felix Brandt', 'Motion designer'),
  P(13, 'Anna Kowal', 'Data analyst'), P(14, 'Chloé Martin', 'Copywriter'), P(15, 'Emma Novak', 'Head of growth'), P(16, 'Nadia Rahman', 'Support'),
];
export const person = (name: string) => PEOPLE.find((p) => p.name === name);
