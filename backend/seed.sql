INSERT INTO users (name, email, password_hash, role) VALUES
  ('Coordonator Demo', 'coord@turnout.ro', 'parola_hash_demo', 'coordinator'),
  ('Administrator ONG', 'admin@turnout.ro', 'parola_hash_demo', 'admin')
ON CONFLICT (email) DO NOTHING;

INSERT INTO events (title, description, location, event_date, coordinator_id) VALUES
  ('Campanie de Ecologizare Parc Central', 'Actiune comunitara de curatenie si plantare de puieti.', 'Parcul Central', '2026-12-10 09:00:00', 1),
  ('Colectare Alimente pentru Banca Locala', 'Sortare si distribuire pachete alimentare pentru familii.', 'Centrul Comunitar', '2026-12-15 10:00:00', 1);

INSERT INTO tasks (event_id, title, description, max_volunteers, default_hours) VALUES
  (1, 'Echipa Plantare Puieti', 'Pregatire gropi si plantare puieti in zona de nord.', 15, 4),
  (1, 'Logistica si Distributie Echipamente', 'Distribuire manusi, saci si unelte voluntarilor.', 5, 4),
  (2, 'Sortare si Ambalare Pachete', 'Verificare termene si ambalare produse alimentare.', 20, 3);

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