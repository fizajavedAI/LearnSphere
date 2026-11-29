-- LearnSphere Sample & Demonstration Seed Data
-- Clearly marks demo courses and demo reviews with is_demo = true.

insert into public.categories (name, slug, description, icon, display_order)
values
  ('Programming', 'programming', 'Master core programming languages, algorithms, and software craftsmanship.', 'Code2', 1),
  ('Artificial Intelligence', 'artificial-intelligence', 'Explore machine learning, neural networks, and applied AI systems.', 'BrainCircuit', 2),
  ('Web Development', 'web-development', 'Build modern, accessible, full-stack web applications from scratch.', 'Globe', 3),
  ('UI/UX Design', 'ui-ux-design', 'Design intuitive interfaces, user flows, and scalable design systems.', 'Palette', 4),
  ('Data Science', 'data-science', 'Turn raw datasets into actionable insight with Python and statistics.', 'BarChart3', 5),
  ('Business', 'business', 'Develop product strategy, digital leadership, and analytical decision-making.', 'Briefcase', 6),
  ('Mathematics', 'mathematics', 'Strengthen your foundation in discrete math, linear algebra, and logic.', 'Sigma', 7)
on conflict (slug) do nothing;

insert into public.platform_settings (key, value)
values
  ('general', '{"platformName": "LearnSphere", "tagline": "Learn Today. Lead Tomorrow.", "allowInstructorApplications": true, "requireEmailVerification": true, "maintenanceMode": false}'::jsonb)
on conflict (key) do nothing;

-- Seed 7 flagship demo courses
with cat as (
  select slug, id from public.categories
)
insert into public.courses (
  instructor_display_name, category_id, title, slug, subtitle, description,
  thumbnail_url, difficulty, price, is_free, duration_minutes,
  learning_objectives, prerequisites, status, is_featured, is_demo,
  rating_avg, rating_count, enrollment_count
)
values
  (
    'Dr. Elena Vance (Demo Instructor)',
    (select id from cat where slug = 'programming'),
    'Python Programming',
    'python-programming',
    'Write clean, idiomatic Python from foundational syntax to automation and OOP.',
    'A structured, hands-on introduction to Python 3 designed for aspiring engineers and analysts. You will master control flow, functions, data structures, file I/O, object-oriented design, and practical scripting through guided coding labs.',
    '/images/courses/python-programming.svg',
    'Beginner',
    0,
    true,
    420,
    array[
      'Write modular, readable Python programs using functions and classes',
      'Manipulate lists, dictionaries, sets, and files confidently',
      'Handle exceptions cleanly and write basic unit tests',
      'Build a real CLI task automation utility from scratch'
    ],
    array['No prior coding experience required', 'A modern web browser or Python 3 installed locally'],
    'published',
    true,
    true,
    4.9,
    248,
    1840
  ),
  (
    'Prof. Marcus Chen (Demo Instructor)',
    (select id from cat where slug = 'artificial-intelligence'),
    'Introduction to Artificial Intelligence',
    'introduction-to-artificial-intelligence',
    'Understand search algorithms, machine learning foundations, and modern generative AI.',
    'Demystify how intelligent systems reason, learn from data, and evaluate uncertainty. Explore heuristic search, supervised vs. unsupervised learning, neural network intuition, and responsible AI deployment.',
    '/images/courses/intro-ai.svg',
    'Intermediate',
    49.00,
    false,
    540,
    array[
      'Compare classical state-space search with modern statistical learning',
      'Train and evaluate regression and classification models',
      'Explain how transformers and attention mechanisms process language',
      'Identify bias, evaluation pitfalls, and ethical AI safeguards'
    ],
    array['Basic Python familiarity', 'High-school algebra and probability'],
    'published',
    true,
    true,
    4.8,
    192,
    1420
  ),
  (
    'Sarah Jenkins (Demo Instructor)',
    (select id from cat where slug = 'web-development'),
    'Full Stack Web Development',
    'full-stack-web-development',
    'Build production-ready web apps with React, Next.js, TypeScript, and PostgreSQL.',
    'Go from responsive UI components to authenticated full-stack applications. Learn component architecture, REST & server actions, relational schema design, row-level security, and cloud deployment workflows.',
    '/images/courses/full-stack-web.svg',
    'Intermediate',
    59.00,
    false,
    720,
    array[
      'Architect responsive, accessible UIs with React, Next.js, and Tailwind CSS',
      'Design normalized PostgreSQL schemas with secure Row Level Security',
      'Implement cookie-based authentication and role-protected API routes',
      'Deploy and monitor a complete full-stack web application'
    ],
    array['HTML & CSS basics', 'Introductory JavaScript fundamentals'],
    'published',
    true,
    true,
    4.9,
    310,
    2190
  ),
  (
    'Maya Lin (Demo Instructor)',
    (select id from cat where slug = 'ui-ux-design'),
    'UI/UX Design Fundamentals',
    'ui-ux-design-fundamentals',
    'Craft human-centered interfaces, wireframes, design tokens, and accessible prototypes.',
    'Learn how top product designers turn ambiguous user problems into crisp, intuitive interfaces. Covers user research, information architecture, typography hierarchy, color contrast, and reusable component systems.',
    '/images/courses/ui-ux-design.svg',
    'Beginner',
    0,
    true,
    360,
    array[
      'Conduct lightweight user interviews and synthesize journey maps',
      'Apply visual hierarchy, spacing grids, and WCAG contrast standards',
      'Build scalable typography and color token systems',
      'Deliver interactive, developer-ready design specifications'
    ],
    array['Curiosity about digital products', 'No prior design tools required'],
    'published',
    true,
    true,
    4.8,
    164,
    1290
  ),
  (
    'Dr. Aris Thorne (Demo Instructor)',
    (select id from cat where slug = 'data-science'),
    'Data Science with Python',
    'data-science-with-python',
    'Analyze real-world datasets using Pandas, NumPy, exploratory visualization, and inference.',
    'Transform messy spreadsheets and event logs into clear narratives. Master vectorized computation, data cleaning, exploratory data analysis, statistical hypothesis testing, and stakeholder-ready charts.',
    '/images/courses/data-science-python.svg',
    'Intermediate',
    39.00,
    false,
    480,
    array[
      'Clean, join, and aggregate large tabular datasets with Pandas',
      'Create clear exploratory visualizations that highlight signal over noise',
      'Apply confidence intervals and hypothesis tests correctly',
      'Present reproducible analytical notebooks to decision-makers'
    ],
    array['Foundational Python syntax', 'Basic descriptive statistics'],
    'published',
    false,
    true,
    4.7,
    138,
    980
  ),
  (
    'David Morales (Demo Instructor)',
    (select id from cat where slug = 'programming'),
    'Database Management Systems',
    'database-management-systems',
    'Design rock-solid relational databases with SQL, indexing, transactions, and normalization.',
    'Understand how modern applications store, index, and query data reliably at scale. Covers ER modeling, 3NF normalization, complex SQL joins and window functions, ACID transactions, and query optimization.',
    '/images/courses/dbms.svg',
    'Intermediate',
    29.00,
    false,
    450,
    array[
      'Model complex business domains into normalized relational schemas',
      'Write expressive SQL queries with joins, CTEs, and window functions',
      'Optimize slow queries using B-tree indexes and EXPLAIN plans',
      'Reason about isolation levels, locks, and data integrity constraints'
    ],
    array['Basic comfort with structured data or spreadsheets'],
    'published',
    false,
    true,
    4.8,
    115,
    860
  ),
  (
    'Prof. Nadia Al-Mansoor (Demo Instructor)',
    (select id from cat where slug = 'mathematics'),
    'Mathematics for Computing',
    'mathematics-for-computing',
    'Master logic, sets, graphs, combinatorics, and linear algebra for computer science.',
    'Build the mathematical intuition behind algorithms, cryptography, and machine learning. Every concept—from propositional logic and proof by induction to matrices and probability—is connected directly to code.',
    '/images/courses/math-computing.svg',
    'Beginner',
    0,
    true,
    390,
    array[
      'Translate algorithmic invariants into formal logic and induction proofs',
      'Model networks and dependencies using graph theory',
      'Compute probabilities and conditional expectations for CS problems',
      'Apply vectors and matrices to transformations and ML foundations'
    ],
    array['High-school mathematics'],
    'published',
    false,
    true,
    4.9,
    142,
    1110
  )
on conflict (slug) do nothing;

-- Seed Lessons for each demo course (4 structured lessons per course)
do $$
declare
  v_course record;
  v_sample_video_1 text := 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
  v_sample_video_2 text := 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';
begin
  for v_course in select id, slug, title from public.courses where is_demo = true loop
    if not exists (select 1 from public.lessons where course_id = v_course.id) then
      insert into public.lessons (course_id, module_title, title, slug, description, video_url, duration_seconds, position, is_preview, resources)
      values
        (
          v_course.id,
          'Module 1: Foundations & Setup',
          'Welcome & Core Mental Models for ' || v_course.title,
          'welcome-and-core-mental-models',
          'Set up your learning environment, explore the syllabus roadmap, and understand the foundational mental models you will use throughout ' || v_course.title || '.',
          v_sample_video_1,
          420,
          1,
          true,
          jsonb_build_array(
            jsonb_build_object('name', v_course.title || ' — Course Syllabus & Roadmap.txt', 'url', '/api/materials/' || v_course.slug || '?doc=syllabus', 'size', '18 KB'),
            jsonb_build_object('name', 'Quick Reference Cheat Sheet.txt', 'url', '/api/materials/' || v_course.slug || '?doc=cheatsheet', 'size', '12 KB')
          )
        ),
        (
          v_course.id,
          'Module 1: Foundations & Setup',
          'Core Building Blocks & Practical Patterns',
          'core-building-blocks',
          'Walk step-by-step through the primary building blocks, terminology, and hands-on patterns with guided examples.',
          v_sample_video_2,
          640,
          2,
          true,
          jsonb_build_array(
            jsonb_build_object('name', 'Lesson 2 Guided Workbook.txt', 'url', '/api/materials/' || v_course.slug || '?doc=workbook', 'size', '24 KB')
          )
        ),
        (
          v_course.id,
          'Module 2: Applied Practice',
          'Hands-On Workshop: Solving Real Scenarios',
          'hands-on-workshop',
          'Apply the concepts from Module 1 to an end-to-end real-world scenario, avoiding common pitfalls along the way.',
          v_sample_video_1,
          780,
          3,
          false,
          jsonb_build_array(
            jsonb_build_object('name', 'Workshop Starter Guide.txt', 'url', '/api/materials/' || v_course.slug || '?doc=workshop', 'size', '20 KB')
          )
        ),
        (
          v_course.id,
          'Module 2: Applied Practice',
          'Capstone Review & Next Steps',
          'capstone-review-and-next-steps',
          'Synthesize everything you have built, prepare for the final assessment quiz, and plan your next learning milestones.',
          v_sample_video_2,
          540,
          4,
          false,
          jsonb_build_array(
            jsonb_build_object('name', 'Capstone Checklist.txt', 'url', '/api/materials/' || v_course.slug || '?doc=capstone', 'size', '14 KB')
          )
        );
    end if;

    -- Seed a quiz for each course if missing
    if not exists (select 1 from public.quizzes where course_id = v_course.id) then
      with q as (
        insert into public.quizzes (course_id, title, description, time_limit_minutes, passing_score)
        values (
          v_course.id,
          v_course.title || ' — Mastery Check',
          'Verify your understanding of the core principles covered in ' || v_course.title || '. Score at least 70% to satisfy the assessment requirement for your certificate.',
          10,
          70
        )
        returning id
      )
      insert into public.quiz_questions (quiz_id, question_text, question_type, options, correct_answer, explanation, points, position)
      select
        q.id,
        item.question_text,
        item.question_type,
        item.options,
        item.correct_answer,
        item.explanation,
        1,
        item.pos
      from q, (
        values
          (
            1,
            'Which practice most reliably improves long-term mastery in ' || v_course.title || '?',
            'multiple_choice',
            '["Passive reading without practice", "Building small applied exercises and testing assumptions", "Memorizing syntax without context", "Skipping foundational mental models"]'::jsonb,
            'Building small applied exercises and testing assumptions',
            'Active recall paired with hands-on implementation builds durable problem-solving intuition.'
          ),
          (
            2,
            'True or False: Breaking complex problems into smaller testable units helps isolate errors earlier.',
            'true_false',
            '["True", "False"]'::jsonb,
            'True',
            'Modular decomposition reduces cognitive load and makes verification straightforward.'
          ),
          (
            3,
            'When reviewing your work before completion, what should you verify first?',
            'multiple_choice',
            '["Only visual polish", "Edge cases, requirements alignment, and clear structure", "Number of files created", "Nothing if it runs once"]'::jsonb,
            'Edge cases, requirements alignment, and clear structure',
            'Checking requirements and edge cases ensures correctness before polish.'
          )
      ) as item(pos, question_text, question_type, options, correct_answer, explanation);
    end if;

    -- Seed an assignment for each course if missing
    if not exists (select 1 from public.assignments where course_id = v_course.id) then
      insert into public.assignments (course_id, title, description, due_days, max_points)
      values (
        v_course.id,
        'Applied Mini-Project: ' || v_course.title,
        'Summarize your key takeaway from Module 2 and describe how you applied the core workflow in a practical mini-project.',
        7,
        100
      );
    end if;

    -- Seed clearly labeled demo reviews
    if not exists (select 1 from public.reviews where course_id = v_course.id and is_demo = true) then
      insert into public.reviews (course_id, reviewer_name, rating, comment, is_demo)
      values
        (v_course.id, 'Amina K. (Demo Learner)', 5, 'Exceptionally clear pacing. The structured modules and downloadable study notes made complex concepts click right away.', true),
        (v_course.id, 'Liam R. (Demo Learner)', 5, 'Well-organized curriculum with practical checkpoints instead of filler content.', true);
    end if;
  end loop;
end $$;
