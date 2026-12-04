-- Bài tập Unit 1. Đáp án nằm ở exercise_keys (học sinh không đọc được).
insert into public.exercises (id, unit, lesson, position, type, title, instruction, content) values
-- ===== Lesson 1 =====
('u1l1-mcq',1,1,1,'mcq','Look and choose','Nhìn hình và chọn đáp án đúng.',
 $j${"questions":[
  {"pic":"😊","q":"How does she feel?","options":["happy","sad","angry"]},
  {"pic":"😄","q":"What do I do?","options":["I smile.","I cry.","I sleep."]},
  {"pic":"👏","q":"What do I do?","options":["I clap my hands.","I stomp my feet.","I jump up high."]},
  {"pic":"🙋‍♂️","q":"Hello, my name is John. What is your name?","options":["Hi, John. My name is Sarah.","I'm sad.","Goodbye!"]},
  {"pic":"🤝","q":"How are you?","options":["I'm good. How about you?","My name is Anna.","I'm 7 years old."]}
 ]}$j$::jsonb),
('u1l1-fill',1,1,2,'fill','Fill in the blanks','Hoàn thành câu bằng từ trong khung.',
 $j${"wordBank":["happy","smile","good","name"],"items":[
  {"before":"My","after":"is Anna."},{"before":"I am","after":"today."},
  {"before":"I","after":"every day."},{"before":"I'm","after":", thank you!"}]}$j$::jsonb),
('u1l1-video',1,1,3,'video','My self-introduction','Quay 1 video giới thiệu bản thân (học thuộc, không nhìn tài liệu).',
 $j${"script":["Hello, everyone! My name is Anna.","I am 7 years old.","I am happy today!","I smile and clap my hands.","Nice to meet you! Goodbye!"],"note":"Hãy thay Anna bằng tên của con."}$j$::jsonb),
-- ===== Lesson 2 =====
('u1l2-mcq',1,2,1,'mcq','Read and tick','Đọc đoạn văn rồi chọn đáp án đúng.',
 $j${"passage":["Hello! My name is Ben.","I feel excited today.","I can jump up high.","I have a ball."],"questions":[
  {"pic":"🧒","q":"What's his name?","options":["Tom","Ben"]},
  {"pic":"🤩","q":"How does Ben feel?","options":["Sad","Excited"]},
  {"pic":"🤸","q":"What can Ben do?","options":["Jump up high","Clap hands"]},
  {"pic":"⚽","q":"What does Ben have?","options":["A balloon","A ball"]}
 ]}$j$::jsonb),
('u1l2-look',1,2,2,'mcq','Look and choose','Nhìn hình và chọn đáp án đúng.',
 $j${"questions":[
  {"pic":"🤩","q":"How does he feel?","options":["I feel excited.","I feel sad."]},
  {"pic":"😢","q":"How does she feel?","options":["I feel excited.","I feel sad."]},
  {"pic":"🎈","q":"B is for ...","options":["Balloon","Cat","Apple"]},
  {"pic":"🏀","q":"What is it?","options":["A cup","A ball","An ant"]}
 ]}$j$::jsonb),
('u1l2-fill',1,2,3,'fill','Complete the sentences','Hoàn thành câu bằng từ trong khung.',
 $j${"wordBank":["excited","sad","jump up high"],"items":[
  {"before":"I feel","after":"when I get a present. 🎁"},
  {"before":"I feel","after":"when my toy is broken. 🧸"},
  {"before":"I can","after":". 🤸"}]}$j$::jsonb),
-- ===== Lesson 3 =====
('u1l3-mcq',1,3,1,'mcq','Look and choose','Nhìn hình và chọn đáp án đúng.',
 $j${"questions":[
  {"pic":"😭","q":"What is it?","options":["cry","angry","cup"]},
  {"pic":"😡","q":"What is it?","options":["cat","stomp feet","angry"]},
  {"pic":"🦶","q":"What do I do when I am angry?","options":["I stomp my feet.","I cry."]},
  {"pic":"🥤","q":"C is for ...","options":["Cup","Cat","Ant"]},
  {"pic":"🐱","q":"C is for ...","options":["Cup","Cat","Ball"]}
 ]}$j$::jsonb),
('u1l3-reorder',1,3,2,'reorder','Reorder and write','Bấm vào các từ để sắp xếp thành câu hoàn chỉnh.',
 $j${"items":[
  {"words":["feel","I","angry."]},
  {"words":["I","am","when","cry","sad.","I"]},
  {"words":["my","feet","angry.","I","when","stomp","I","am"]},
  {"words":["you","are","What","sad?","do","you","do","when"]}
 ]}$j$::jsonb),
('u1l3-video',1,3,3,'video','My feelings video','Quay video ngắn trả lời 4 câu hỏi.',
 $j${"script":["What is your name? → My name is ___.","How do you feel today? → I feel ___.","What do you do when you are sad? → I ___ when I am sad.","What do you do when you are angry? → I ___ when I am angry."],"note":"Con tự đọc câu hỏi và trả lời."}$j$::jsonb),
-- ===== Lesson 4 =====
('u1l4-mcq',1,4,1,'mcq','My Happy Day','Đọc đoạn văn rồi chọn đáp án đúng.',
 $j${"passage":["Hello! My name is Tom.","I have a dog.","I feel happy when I play with my dog.","I smile and clap my hands.","Now, I feel tired.","I go to sleep."],"questions":[
  {"pic":"🧒","q":"What is his name?","options":["Ben","Tom"]},
  {"pic":"🐕","q":"What does Tom have?","options":["A dog","A duck"]},
  {"pic":"😊","q":"How does Tom feel when he plays with his dog?","options":["Happy","Angry"]},
  {"pic":"😴","q":"What does Tom do when he is tired?","options":["He jumps up high.","He goes to sleep."]}
 ]}$j$::jsonb),
('u1l4-fill',1,4,2,'fill','Look and complete','Hoàn thành câu bằng từ trong khung.',
 $j${"wordBank":["tired","sleep","angry","excited","sad","happy"],"items":[
  {"before":"I go to","after":"when I am tired. 🛌"},
  {"before":"I feel","after":"when I play with my dog. 🐕"},
  {"before":"I cry when I am","after":". 😭"},
  {"before":"I jump up high when I am","after":". 🤩"},
  {"before":"I stomp my feet when I am","after":". 😡"},
  {"before":"I feel","after":"now. I go to sleep. 😴"}]}$j$::jsonb),
('u1l4-video',1,4,3,'video','My Feelings Challenge','Quay video 1–2 phút: nói câu và làm biểu cảm, hành động tương ứng.',
 $j${"script":["I feel happy. I smile and clap my hands. 😊👏","I feel excited. I jump up high. 🤩","I feel sad. I cry when I am sad. 😢","I feel angry. I stomp my feet when I am angry. 😡","I feel tired. I go to sleep. 😴"],"note":"Cố gắng không nhìn tài liệu nhé!"}$j$::jsonb),
-- ===== Lesson 5: Review =====
('u1l5-mcq',1,5,1,'mcq','Unit 1 Review','Ôn tập toàn bộ Unit 1.',
 $j${"questions":[
  {"pic":"🤩","q":"How do you feel?","options":["I feel excited.","I feel tired.","I feel sad."]},
  {"pic":"😢","q":"What do you do when you are sad?","options":["I cry when I am sad.","I smile when I am sad."]},
  {"pic":"😡","q":"What do you do when you are angry?","options":["I clap my hands.","I stomp my feet."]},
  {"pic":"🛌","q":"What do you do when you are tired?","options":["I go to sleep.","I jump up high."]},
  {"pic":"🍎","q":"A is for ...","options":["Apple","Ball","Duck"]},
  {"pic":"🦆","q":"D is for ...","options":["Dog","Duck","Cup"]}
 ]}$j$::jsonb),
('u1l5-reorder',1,5,2,'reorder','Make sentences','Bấm vào các từ để sắp xếp thành câu.',
 $j${"items":[
  {"words":["excited.","feel","I"]},
  {"words":["you","How","feel?","do"]},
  {"words":["smile","I","happy.","am","when","I"]}
 ]}$j$::jsonb),
('u1l5-video',1,5,3,'video','Tell me about your feelings','Quay video nói về cảm xúc của con hôm nay.',
 $j${"script":["Hello! My name is ___.","I feel ___ today.","I ___ when I am ___."],"note":"Tự nghĩ câu trả lời của riêng con nhé!"}$j$::jsonb);

insert into public.exercise_keys (exercise_id, answer) values
('u1l1-mcq','[0,0,0,0,0]'),
('u1l1-fill','["name","happy","smile","good"]'),
('u1l2-mcq','[1,1,0,1]'),
('u1l2-look','[0,1,0,1]'),
('u1l2-fill','["excited","sad","jump up high"]'),
('u1l3-mcq','[0,2,0,0,1]'),
('u1l3-reorder','["I feel angry.","I cry when I am sad.","I stomp my feet when I am angry.","What do you do when you are sad?"]'),
('u1l4-mcq','[1,0,0,1]'),
('u1l4-fill','["sleep","happy","sad","excited","angry","tired"]'),
('u1l5-mcq','[0,0,1,0,0,1]'),
('u1l5-reorder','["I feel excited.","How do you feel?","I smile when I am happy."]');
