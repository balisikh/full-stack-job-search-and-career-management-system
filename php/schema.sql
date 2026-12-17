CREATE TABLE IF NOT EXISTS tools (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  category VARCHAR(80) NOT NULL
);

INSERT INTO tools (name, category) VALUES
  ('HTML5', 'Markup'),
  ('CSS3', 'Style'),
  ('JavaScript', 'Language'),
  ('jQuery', 'Library'),
  ('Bootstrap 5', 'Framework'),
  ('PHP', 'Server'),
  ('MySQL', 'Database'),
  ('AJAX', 'Technique'),
  ('Git', 'Version control'),
  ('GitHub', 'Version control')
ON DUPLICATE KEY UPDATE category = VALUES(category);
