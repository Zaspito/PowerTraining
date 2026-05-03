-- ================================================
-- GymRoutine App - Esquema de base de datos
-- Incluye estructura, relaciones, índices y datos iniciales
-- ================================================

CREATE DATABASE IF NOT EXISTS gym_routine_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gym_routine_db;

-- ================================================
-- USUARIOS
-- ================================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    subscription_type ENUM('free', 'premium') DEFAULT 'free',
    routines_used_this_month INT DEFAULT 0,
    bonus_routines INT DEFAULT 0,
    points INT DEFAULT 0,
    month_reset_date DATE DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_users_subscription (subscription_type),
    INDEX idx_users_month_reset (month_reset_date)
) ENGINE=InnoDB;

-- ================================================
-- GRUPOS MUSCULARES Y SUBGRUPOS
-- ================================================
CREATE TABLE muscle_groups (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    icon VARCHAR(50) DEFAULT NULL,
    recovery_hours INT DEFAULT 48,
    UNIQUE KEY unique_muscle_group_name (name)
) ENGINE=InnoDB;

CREATE TABLE muscle_subgroups (
    id INT AUTO_INCREMENT PRIMARY KEY,
    muscle_group_id INT NOT NULL,
    name VARCHAR(80) NOT NULL,
    UNIQUE KEY unique_subgroup_per_group (muscle_group_id, name),
    INDEX idx_subgroup_group (muscle_group_id),
    FOREIGN KEY (muscle_group_id) REFERENCES muscle_groups(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ================================================
-- EJERCICIOS
-- ================================================
CREATE TABLE exercises (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    description TEXT,
    muscle_group_id INT NOT NULL,
    muscle_subgroup_id INT DEFAULT NULL,
    equipment_type ENUM('bodyweight', 'dumbbells', 'full_gym') DEFAULT 'full_gym',
    objective ENUM('fat_loss', 'endurance', 'hypertrophy', 'strength') DEFAULT 'hypertrophy',
    difficulty ENUM('beginner', 'intermediate', 'advanced') DEFAULT 'intermediate',
    duration_minutes INT DEFAULT 3,
    video_url VARCHAR(500) DEFAULT NULL,
    image_url VARCHAR(500) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_exercises_group_equipment_objective (muscle_group_id, equipment_type, objective),
    INDEX idx_exercises_subgroup (muscle_subgroup_id),
    INDEX idx_exercises_difficulty (difficulty),
    FOREIGN KEY (muscle_group_id) REFERENCES muscle_groups(id) ON DELETE CASCADE,
    FOREIGN KEY (muscle_subgroup_id) REFERENCES muscle_subgroups(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ================================================
-- RUTINAS
-- ================================================
CREATE TABLE routines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    objective ENUM('fat_loss', 'endurance', 'hypertrophy', 'strength') DEFAULT 'hypertrophy',
    duration_minutes INT DEFAULT 45,
    equipment_type ENUM('bodyweight', 'dumbbells', 'full_gym') DEFAULT 'full_gym',
    completed TINYINT(1) DEFAULT 0,
    completed_at TIMESTAMP NULL DEFAULT NULL,
    points_earned INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_routines_user_created (user_id, created_at),
    INDEX idx_routines_user_completed (user_id, completed),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE routine_exercises (
    id INT AUTO_INCREMENT PRIMARY KEY,
    routine_id INT NOT NULL,
    exercise_id INT NOT NULL,
    sets_count INT DEFAULT 3,
    reps VARCHAR(30) DEFAULT '10',
    rest_seconds INT DEFAULT 60,
    order_index INT DEFAULT 0,
    UNIQUE KEY unique_exercise_per_routine_order (routine_id, order_index),
    INDEX idx_routine_exercises_routine (routine_id),
    INDEX idx_routine_exercises_exercise (exercise_id),
    FOREIGN KEY (routine_id) REFERENCES routines(id) ON DELETE CASCADE,
    FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE routine_muscle_groups (
    id INT AUTO_INCREMENT PRIMARY KEY,
    routine_id INT NOT NULL,
    muscle_group_id INT NOT NULL,
    UNIQUE KEY unique_routine_muscle_group (routine_id, muscle_group_id),
    INDEX idx_routine_muscle_groups_group (muscle_group_id),
    FOREIGN KEY (routine_id) REFERENCES routines(id) ON DELETE CASCADE,
    FOREIGN KEY (muscle_group_id) REFERENCES muscle_groups(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ================================================
-- FAVORITOS
-- ================================================
CREATE TABLE favorites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    exercise_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_fav (user_id, exercise_id),
    INDEX idx_favorites_user_created (user_id, created_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ================================================
-- HISTORIAL DE PUNTOS
-- ================================================
CREATE TABLE points_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    points INT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_points_log_user_created (user_id, created_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ================================================
-- HISTORIAL DE ENTRENAMIENTO
-- ================================================
CREATE TABLE muscle_training_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    muscle_group_id INT NOT NULL,
    trained_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_training_log_user_group_date (user_id, muscle_group_id, trained_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (muscle_group_id) REFERENCES muscle_groups(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ================================================
-- DATOS INICIALES: GRUPOS MUSCULARES
-- ================================================
INSERT INTO muscle_groups (id, name, icon, recovery_hours) VALUES
(1, 'Pecho', 'chest', 48),

(2, 'Espalda', 'back', 48),
(3, 'Piernas', 'legs', 72),
(4, 'Hombros', 'shoulders', 48),
(5, 'Biceps', 'biceps', 36),
(6, 'Triceps', 'triceps', 36),
(7, 'Abdominales', 'abs', 24),
(8, 'Gluteos', 'glutes', 48);

-- ================================================
-- SEED DATA: Muscle Subgroups
-- ================================================
INSERT INTO muscle_subgroups (id, muscle_group_id, name) VALUES
-- Pecho
(1, 1, 'Pecho Superior'),
(2, 1, 'Pecho Medio'),
(3, 1, 'Pecho Inferior'),
-- Espalda
(4, 2, 'Dorsal'),
(5, 2, 'Trapecio'),
(6, 2, 'Lumbar'),
(7, 2, 'Romboides'),
-- Piernas
(8, 3, 'Cuádriceps'),
(9, 3, 'Isquiotibiales'),
(10, 3, 'Gemelos'),
(11, 3, 'Aductores'),
-- Hombros
(12, 4, 'Deltoides Anterior'),
(13, 4, 'Deltoides Lateral'),
(14, 4, 'Deltoides Posterior'),
-- Bíceps
(15, 5, 'Bíceps Largo'),
(16, 5, 'Bíceps Corto'),
(17, 5, 'Braquial'),
-- Tríceps
(18, 6, 'Tríceps Largo'),
(19, 6, 'Tríceps Lateral'),
(20, 6, 'Tríceps Medial'),
-- Abdominales
(21, 7, 'Recto Abdominal'),
(22, 7, 'Oblicuos'),
(23, 7, 'Transverso'),
-- Glúteos
(24, 8, 'Glúteo Mayor'),
(25, 8, 'Glúteo Medio'),
(26, 8, 'Glúteo Menor');

-- ================================================
-- SEED DATA: Exercises (80+ exercises)
-- ================================================

-- ---- PECHO (Chest) ----
INSERT INTO exercises (name, description, muscle_group_id, muscle_subgroup_id, equipment_type, objective, difficulty, duration_minutes, video_url) VALUES
('Press de Banca', 'Acostado en un banco plano, baja la barra hasta el pecho y empuja hacia arriba.', 1, 2, 'full_gym', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/rT7DgCr-3pg'),
('Press Inclinado con Barra', 'En banco inclinado a 30-45°, press de barra enfocando pecho superior.', 1, 1, 'full_gym', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/SrqOu55lrYU'),
('Press Declinado con Barra', 'En banco declinado, press enfocando la zona inferior del pecho.', 1, 3, 'full_gym', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/LfyQBUKR8SE'),
('Aperturas con Mancuernas', 'En banco plano, abre los brazos con mancuernas en arco controlado.', 1, 2, 'dumbbells', 'hypertrophy', 'beginner', 3, 'https://www.youtube.com/embed/eozdVDA78K0'),
('Press con Mancuernas Inclinado', 'Press con mancuernas en banco inclinado para pecho superior.', 1, 1, 'dumbbells', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/8iPEnn-ltC8'),
('Flexiones', 'Ejercicio clásico de empuje con peso corporal para pecho.', 1, 2, 'bodyweight', 'endurance', 'beginner', 2, 'https://www.youtube.com/embed/IODxDxX7oi4'),
('Flexiones Inclinadas', 'Flexiones con pies elevados enfocando pecho superior.', 1, 1, 'bodyweight', 'endurance', 'intermediate', 2, 'https://www.youtube.com/embed/4dF1DOWzf20'),
('Cruces en Polea', 'De pie entre poleas, cruza los brazos frente al pecho.', 1, 2, 'full_gym', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/taI4XduLpTk'),
('Fondos en Paralelas', 'Desciende entre barras paralelas inclinándote adelante para pecho.', 1, 3, 'bodyweight', 'hypertrophy', 'advanced', 3, 'https://www.youtube.com/embed/2z8JmcrW-As'),
('Press en Máquina', 'Press de pecho en máquina guiada, ideal para principiantes.', 1, 2, 'full_gym', 'hypertrophy', 'beginner', 3, 'https://www.youtube.com/embed/xUm0BiZCWlQ'),

-- ---- ESPALDA (Back) ----
('Dominadas', 'Agarre prono, sube hasta que la barbilla supere la barra.', 2, 4, 'bodyweight', 'hypertrophy', 'advanced', 3, 'https://www.youtube.com/embed/eGo4IYlbE5g'),
('Remo con Barra', 'Inclinado 45°, tira de la barra hacia el abdomen.', 2, 4, 'full_gym', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/vT2GjY_Umpw'),
('Jalón al Pecho', 'En polea alta, tira de la barra hacia el pecho con agarre ancho.', 2, 4, 'full_gym', 'hypertrophy', 'beginner', 3, 'https://www.youtube.com/embed/CAwf7n6Luuc'),
('Remo con Mancuerna', 'Apoyado en banco, tira de la mancuerna hacia la cadera.', 2, 7, 'dumbbells', 'hypertrophy', 'beginner', 3, 'https://www.youtube.com/embed/pYcpY20QaE8'),
('Peso Muerto', 'Levanta la barra del suelo con espalda recta, ejercicio compuesto.', 2, 6, 'full_gym', 'hypertrophy', 'advanced', 4, 'https://www.youtube.com/embed/op9kVnSso6Q'),
('Remo en Polea Baja', 'Sentado, tira del agarre hacia el abdomen con espalda recta.', 2, 7, 'full_gym', 'hypertrophy', 'beginner', 3, 'https://www.youtube.com/embed/GZbfZ033f74'),
('Pull-over con Mancuerna', 'Acostado transversal en banco, arco amplio con mancuerna.', 2, 4, 'dumbbells', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/FK4rHfWKEac'),
('Encogimientos con Barra', 'De pie, encoge los hombros con barra pesada para trapecio.', 2, 5, 'full_gym', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/cJRVVxmytaM'),
('Remo Invertido', 'Colgado bajo barra a altura de cadera, tira del cuerpo hacia arriba.', 2, 7, 'bodyweight', 'endurance', 'intermediate', 2, 'https://www.youtube.com/embed/dYOTJkgRCnk'),
('Hiperextensiones', 'En banco de extensión, sube el torso trabajando lumbar.', 2, 6, 'bodyweight', 'endurance', 'beginner', 2, 'https://www.youtube.com/embed/ph3pddpKzzw'),

-- ---- PIERNAS (Legs) ----
('Sentadilla con Barra', 'Barra en espalda alta, desciende hasta muslos paralelos al suelo.', 3, 8, 'full_gym', 'hypertrophy', 'intermediate', 4, 'https://www.youtube.com/embed/ultWZbUMPL8'),
('Prensa de Piernas', 'En máquina de prensa, empuja la plataforma con ambas piernas.', 3, 8, 'full_gym', 'hypertrophy', 'beginner', 3, 'https://www.youtube.com/embed/IZxyjW7MPJQ'),
('Extensión de Cuádriceps', 'En máquina, extiende las piernas para aislar cuádriceps.', 3, 8, 'full_gym', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/YyvSfVjQeL0'),
('Curl Femoral', 'En máquina, flexiona las piernas para aislar isquiotibiales.', 3, 9, 'full_gym', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/1Tq3QdYUuHs'),
('Zancadas con Mancuernas', 'Da un paso largo adelante con mancuernas, flexiona ambas rodillas.', 3, 8, 'dumbbells', 'fat_loss', 'intermediate', 3, 'https://www.youtube.com/embed/D7KaRcUTQeE'),
('Peso Muerto Rumano', 'Con barra, bisagra de cadera manteniendo piernas casi rectas.', 3, 9, 'full_gym', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/7AaaYQsEVWQ'),
('Elevación de Gemelos', 'De pie en máquina o escalón, sube sobre las puntas de los pies.', 3, 10, 'full_gym', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/-M4-G8p8fmc'),
('Sentadilla Búlgara', 'Pie trasero elevado en banco, sentadilla unilateral.', 3, 8, 'dumbbells', 'hypertrophy', 'advanced', 3, 'https://www.youtube.com/embed/2C-uNgKwPLE'),
('Sentadilla Sumo', 'Piernas muy abiertas, pies a 45°, baja con espalda recta.', 3, 11, 'dumbbells', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/9ZuXKqRbT9k'),
('Sentadilla con Peso Corporal', 'Sentadilla clásica sin peso adicional.', 3, 8, 'bodyweight', 'endurance', 'beginner', 2, 'https://www.youtube.com/embed/aclHkVaku9U'),

-- ---- HOMBROS (Shoulders) ----
('Press Militar con Barra', 'De pie, empuja la barra desde hombros hasta extensión completa.', 4, 12, 'full_gym', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/2yjwXTZQDDI'),
('Elevaciones Laterales', 'De pie, eleva mancuernas hacia los lados hasta altura de hombros.', 4, 13, 'dumbbells', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/3VcKaXpzqRo'),
('Elevaciones Frontales', 'Eleva mancuernas al frente con brazos estirados.', 4, 12, 'dumbbells', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/-t7fuZ0KhDA'),
('Pájaro con Mancuernas', 'Inclinado hacia delante, eleva mancuernas lateralmente.', 4, 14, 'dumbbells', 'hypertrophy', 'intermediate', 2, 'https://www.youtube.com/embed/ttvfGg9d76c'),
('Press Arnold', 'Press con rotación durante el movimiento, trabaja las tres cabezas.', 4, 13, 'dumbbells', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/6Z15_WdXmVw'),
('Face Pull', 'En polea alta, tira hacia la cara con agarre de cuerda.', 4, 14, 'full_gym', 'endurance', 'beginner', 2, 'https://www.youtube.com/embed/rep-qVOkqgk'),
('Press con Mancuernas Sentado', 'Sentado en banco con respaldo, press de mancuernas.', 4, 12, 'dumbbells', 'hypertrophy', 'beginner', 3, 'https://www.youtube.com/embed/qEwKCR5JCog'),
('Encogimientos con Mancuernas', 'De pie, encoge hombros con mancuernas para trapecio superior.', 4, 13, 'dumbbells', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/cJRVVxmytaM'),
('Pike Push-ups', 'Flexiones en posición de pica para deltoides.', 4, 12, 'bodyweight', 'endurance', 'intermediate', 2, 'https://www.youtube.com/embed/sposDXWEB0A'),
('Elevación Lateral en Polea', 'Elevación lateral usando polea baja para tensión constante.', 4, 13, 'full_gym', 'hypertrophy', 'intermediate', 2, 'https://www.youtube.com/embed/PyUDiJUib3Y'),

-- ---- BÍCEPS ----
('Curl con Barra', 'De pie, flexiona los codos elevando la barra recta.', 5, 15, 'full_gym', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/kwG2ipFRgfo'),
('Curl con Mancuernas Alterno', 'Flexión alterna de codos con supinación durante el movimiento.', 5, 15, 'dumbbells', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/sAq_ocpRh_I'),
('Curl Martillo', 'Curl con agarre neutro que enfatiza el braquial.', 5, 17, 'dumbbells', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/zC3nLlEvin4'),
('Curl en Banco Scott', 'Curl con barra apoyando brazos en banco predicador.', 5, 16, 'full_gym', 'hypertrophy', 'intermediate', 2, 'https://www.youtube.com/embed/fIWP-FRFNU0'),
('Curl Concentrado', 'Sentado, curl unilateral apoyando codo en muslo.', 5, 16, 'dumbbells', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/Jvj2wV0vOYU'),
('Curl en Polea Baja', 'Curl de bíceps usando polea baja con barra recta.', 5, 15, 'full_gym', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/NFzTWp2qpiE'),
('Curl Inclinado con Mancuernas', 'Sentado en banco inclinado, curl con estiramiento máximo.', 5, 15, 'dumbbells', 'hypertrophy', 'intermediate', 2, 'https://www.youtube.com/embed/soxrZlIl35U'),
('Curl Araña', 'Curl apoyado en lado inclinado del banco Scott.', 5, 16, 'dumbbells', 'hypertrophy', 'intermediate', 2, 'https://www.youtube.com/embed/kvAaJKFniKg'),
('Curl con Banda Elástica', 'Curl con banda de resistencia para tensión progresiva.', 5, 15, 'bodyweight', 'endurance', 'beginner', 2, 'https://www.youtube.com/embed/GJBV3JMNoj4'),
('Chin-ups (Dominadas Supinas)', 'Dominadas con agarre supino, enfatizando bíceps.', 5, 15, 'bodyweight', 'hypertrophy', 'advanced', 3, 'https://www.youtube.com/embed/brhRXlOhsAM'),

-- ---- TRÍCEPS ----
('Fondos en Banco', 'Manos en banco detrás, baja el cuerpo flexionando codos.', 6, 18, 'bodyweight', 'endurance', 'beginner', 2, 'https://www.youtube.com/embed/6kALZikXxLc'),
('Extensión de Tríceps en Polea', 'En polea alta, extiende los codos empujando hacia abajo.', 6, 19, 'full_gym', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/2-LAMcpzODU'),
('Press Francés', 'Acostado, baja la barra hacia la frente y extiende.', 6, 18, 'full_gym', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/d_KZxkY_0cM'),
('Extensión con Mancuerna sobre Cabeza', 'Sentado, extiende mancuerna detrás de la cabeza.', 6, 18, 'dumbbells', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/_gsUck-7M74'),
('Patada de Tríceps', 'Inclinado, extiende el codo empujando mancuerna hacia atrás.', 6, 19, 'dumbbells', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/6SS6K3lAwZ8'),
('Press Cerrado', 'Press de banca con agarre estrecho para enfatizar tríceps.', 6, 20, 'full_gym', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/nEF0bv2FW94'),
('Extensión en Polea con Cuerda', 'Extensión de tríceps con accesorio de cuerda en polea.', 6, 19, 'full_gym', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/kiuVA0gs3EI'),
('Flexiones Diamante', 'Flexiones con manos juntas formando un diamante.', 6, 20, 'bodyweight', 'endurance', 'intermediate', 2, 'https://www.youtube.com/embed/J0DnG1_S3lg'),
('Extensión con Barra EZ', 'Acostado, extensión de tríceps con barra EZ.', 6, 18, 'full_gym', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/d_KZxkY_0cM'),
('Press JM', 'Híbrido entre press cerrado y press francés.', 6, 20, 'full_gym', 'hypertrophy', 'advanced', 3, 'https://www.youtube.com/embed/VTz0g_DVV-g'),

-- ---- ABDOMINALES ----
('Crunch', 'Acostado boca arriba, eleva cabeza y hombros contrayendo abdomen.', 7, 21, 'bodyweight', 'endurance', 'beginner', 2, 'https://www.youtube.com/embed/Xyd_fa5zoEU'),
('Plancha', 'Posición de tabla sobre antebrazos, mantener cuerpo alineado.', 7, 23, 'bodyweight', 'endurance', 'beginner', 2, 'https://www.youtube.com/embed/ASdvN_XEl_c'),
('Elevación de Piernas', 'Colgado en barra, eleva las piernas rectas hasta 90°.', 7, 21, 'bodyweight', 'hypertrophy', 'intermediate', 2, 'https://www.youtube.com/embed/hdng3Nm1x_E'),
('Russian Twist', 'Sentado con torso inclinado, rota de lado a lado con peso.', 7, 22, 'dumbbells', 'endurance', 'intermediate', 2, 'https://www.youtube.com/embed/wkD8rjkodUI'),
('Plancha Lateral', 'Sobre un antebrazo, mantener cuerpo alineado de lado.', 7, 22, 'bodyweight', 'endurance', 'beginner', 2, 'https://www.youtube.com/embed/K2VljzCC16g'),
('Mountain Climbers', 'En posición de flexión, alterna rodillas al pecho rápidamente.', 7, 21, 'bodyweight', 'fat_loss', 'beginner', 2, 'https://www.youtube.com/embed/nmwgirgXLYM'),
('Ab Wheel Rollout', 'Rueda abdominal desde rodillas, extiende y contrae.', 7, 23, 'full_gym', 'hypertrophy', 'advanced', 2, 'https://www.youtube.com/embed/FcxDEfPHXuQ'),
('Crunch en Polea', 'De rodillas, flexiona el torso con resistencia de polea.', 7, 21, 'full_gym', 'hypertrophy', 'intermediate', 2, 'https://www.youtube.com/embed/AV5PmrIVmDo'),
('Bicycle Crunch', 'Pedaleo alterno tocando codo con rodilla opuesta.', 7, 22, 'bodyweight', 'fat_loss', 'beginner', 2, 'https://www.youtube.com/embed/9FGilxCbdz8'),
('Dead Bug', 'Acostado boca arriba, extiende brazo y pierna opuestos alternando.', 7, 23, 'bodyweight', 'endurance', 'beginner', 2, 'https://www.youtube.com/embed/4XLEnwUr1d8'),

-- ---- GLÚTEOS ----
('Hip Thrust con Barra', 'Espalda apoyada en banco, empuja caderas hacia arriba con barra.', 8, 24, 'full_gym', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/SEdqd1n0icg'),
('Puente de Glúteos', 'Acostado boca arriba, eleva caderas contrayendo glúteos.', 8, 24, 'bodyweight', 'endurance', 'beginner', 2, 'https://www.youtube.com/embed/8bbE64NuDTU'),
('Sentadilla Sumo con Mancuerna', 'Piernas abiertas, pies a 45°, sentadilla profunda con mancuerna.', 8, 24, 'dumbbells', 'hypertrophy', 'intermediate', 3, 'https://www.youtube.com/embed/9ZuXKqRbT9k'),
('Patada de Glúteo en Polea', 'En polea baja, extiende la pierna hacia atrás.', 8, 24, 'full_gym', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/6kRJmHnbocs'),
('Abducción en Máquina', 'Separa las piernas contra resistencia en máquina.', 8, 25, 'full_gym', 'hypertrophy', 'beginner', 2, 'https://www.youtube.com/embed/83xs64lKYMs'),
('Step Up con Mancuernas', 'Sube a un cajón alto alternando piernas con mancuernas.', 8, 24, 'dumbbells', 'fat_loss', 'intermediate', 3, 'https://www.youtube.com/embed/dQqApCGd5Ag'),
('Clamshell', 'Acostado de lado, abre rodillas manteniendo pies juntos.', 8, 25, 'bodyweight', 'endurance', 'beginner', 2, 'https://www.youtube.com/embed/cjk3ZfHTsck'),
('Peso Muerto Sumo', 'Peso muerto con piernas muy abiertas enfocando glúteos.', 8, 24, 'full_gym', 'hypertrophy', 'advanced', 4, 'https://www.youtube.com/embed/tfYGHBmNhWY'),
('Zancada Lateral', 'Da un paso lateral amplio flexionando la pierna de apoyo.', 8, 25, 'bodyweight', 'fat_loss', 'beginner', 2, 'https://www.youtube.com/embed/gwWv7aPcD88'),
('Fire Hydrant', 'A cuatro puntos, eleva la pierna lateralmente con rodilla flexionada.', 8, 26, 'bodyweight', 'endurance', 'beginner', 2, 'https://www.youtube.com/embed/La3xzXvnEjE');

-- ================================================
-- SEED: Admin user (password: admin123)
-- ================================================
INSERT INTO users (username, email, password_hash, role, subscription_type, points)
VALUES ('admin', 'admin@gymroutine.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'premium', 0);
