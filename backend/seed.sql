-- Toate conturile demo au parola: parola123 (hash bcrypt, cost 10)
INSERT INTO users (name, email, password_hash, role) VALUES
  ('Coordonator Demo', 'coord@turnout.ro', '$2b$10$MTMdKHrPMqJPhYyozVwnaewBlgbPM4WBxDl1j7q.d1.loLz9ECw4m', 'coordinator'),
  ('Administrator ONG', 'admin@turnout.ro', '$2b$10$MTMdKHrPMqJPhYyozVwnaewBlgbPM4WBxDl1j7q.d1.loLz9ECw4m', 'admin'),
  ('Ivanik Ștefana', 'stefana@turnout.ro', '$2b$10$MTMdKHrPMqJPhYyozVwnaewBlgbPM4WBxDl1j7q.d1.loLz9ECw4m', 'coordinator'),
  ('Irimia Denisa', 'denisa@turnout.ro', '$2b$10$MTMdKHrPMqJPhYyozVwnaewBlgbPM4WBxDl1j7q.d1.loLz9ECw4m', 'admin'),
  ('Maria Popescu', 'maria@exemplu.ro', '$2b$10$MTMdKHrPMqJPhYyozVwnaewBlgbPM4WBxDl1j7q.d1.loLz9ECw4m', 'volunteer')
ON CONFLICT (email) DO NOTHING;

INSERT INTO events (title, description, location, event_date, coordinator_id) VALUES
  ('Ecologizare în Parcul Rozelor', 'Strângem deșeurile de pe alei și plantăm puieți pe zona dinspre Bega.', 'Parcul Rozelor, Timișoara', '2026-12-10 09:00:00', 1),
  ('Colectare de alimente pentru familii', 'Sortăm și ambalăm pachete cu alimente pentru familiile din cartier.', 'Centrul comunitar Fabric, Timișoara', '2026-12-15 10:00:00', 1),
  ('Curățenie pe malul Begăi', 'Curățăm malul Begăi între Podul Decebal și Podul Mihai Viteazu. Organizația asigură mănușile, sacii și apa.', 'Podul Decebal, Timișoara', '2026-12-12 09:00:00', 1),
  ('Atelier de lectură pentru copii', 'Citim povești cu copiii de la centrul de zi din Iosefin.', 'Iosefin, Timișoara', '2026-12-19 11:00:00', 1);

INSERT INTO tasks (event_id, title, description, max_volunteers, default_hours) VALUES
  (1, 'Plantare puieți', 'Pregătirea gropilor și plantarea puieților.', 15, 4),
  (1, 'Logistică și echipamente', 'Împărțirea mănușilor, sacilor și uneltelor.', 5, 4),
  (2, 'Sortare și ambalare pachete', 'Verificarea termenelor și ambalarea alimentelor.', 20, 3),
  (3, 'Strângere deșeuri', 'Curățarea malului pe tronsonul stabilit.', 8, 4),
  (3, 'Distribuire materiale', 'Mănuși, saci și apă pentru voluntari.', 2, 4),
  (4, 'Lectură cu copiii', 'Citit pe grupe mici, câte 3-4 copii.', 4, 2);

INSERT INTO campaigns (title, description, goal_amount, current_amount, deadline) VALUES
  ('Rechizite pentru 100 de copii', 'Strangere de fonduri pentru ghiozdane si rechizite scolare.', 5000.00, 1250.00, '2026-12-20'),
  ('Echipamente pentru Actiuni de Mediu', 'Achizitie unelte si echipamente de protectie pentru voluntari.', 3000.00, 800.00, '2026-12-31');

INSERT INTO resources (name, total_quantity, available_quantity) VALUES
  ('Perechi manusi protectie', 100, 80),
  ('Lopeti gradinarit', 30, 25),
  ('Veste reflectorizante', 50, 40);

INSERT INTO task_resources (task_id, resource_id, allocated_quantity) VALUES
  (1, 1, 20),
  (1, 2, 5),
  (2, 3, 10);