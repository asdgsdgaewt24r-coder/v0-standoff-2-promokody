CREATE TABLE IF NOT EXISTS reviews (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  avatar text NOT NULL DEFAULT 'A',
  text text NOT NULL,
  stars integer NOT NULL DEFAULT 5 CHECK (stars >= 1 AND stars <= 5),
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public select visible reviews"
  ON reviews FOR SELECT TO public USING (is_visible = true);

CREATE POLICY "Allow public insert reviews"
  ON reviews FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Allow public update reviews"
  ON reviews FOR UPDATE TO public USING (true);

CREATE POLICY "Allow public delete reviews"
  ON reviews FOR DELETE TO public USING (true);

-- Seed with sample reviews
INSERT INTO reviews (name, avatar, text, stars) VALUES
  ('Артём К.', 'А', 'Получил нож за пару минут! Реально работает, спасибо!', 5),
  ('Денис М.', 'Д', 'Не верил что даст нож, но всё пришло. Красавчики', 5),
  ('Влад Р.', 'В', 'Норм сайт, выполнил 2 задания и получил промокод', 5),
  ('Кирилл С.', 'К', 'Butterfly Gambit теперь у меня! Топ!', 5),
  ('Максим Т.', 'М', 'Быстро и без обмана. Уже хвастаюсь перед друзьями', 5);
