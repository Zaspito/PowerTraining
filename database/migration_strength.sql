-- ================================================
-- Migración: añadir objetivo 'strength' a ENUMs
-- Ejecutar en phpMyAdmin o desde consola MySQL
-- ================================================

USE gym_routine_db;

ALTER TABLE exercises
    MODIFY COLUMN objective ENUM('fat_loss','endurance','hypertrophy','strength') DEFAULT 'hypertrophy';

ALTER TABLE routines
    MODIFY COLUMN objective ENUM('fat_loss','endurance','hypertrophy','strength') DEFAULT 'hypertrophy';
