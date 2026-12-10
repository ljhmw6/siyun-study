-- 12/11 영어 학습만화 교체: 1~4번 주제마다 도입·핵심 만화 2장 (UPDATE만)
update grammar_lessons set cartoon='[{"src": "/grammar/01_1.webp", "caption": "도입 만화"}, {"src": "/grammar/01_2.webp", "caption": "핵심 만화"}]'::jsonb, cartoon_note='단어(book) → 구(a big book) → 문장(I read a book.)! 단어나 구는 뜻은 있지만 **누가 무엇을 하는지**까지 말해야 완전한 문장이 돼.
I read a book.에서 **I는 주어**, **read는 동사**, **a book은 목적어**야. 목적어 없이 Birds fly.처럼 주어 + 동사만으로도 문장이 될 수 있어.', updated_at=now() where lesson_number=1;
update grammar_lessons set cartoon='[{"src": "/grammar/02_1.webp", "caption": "도입 만화"}, {"src": "/grammar/02_2.webp", "caption": "핵심 만화"}]'::jsonb, cartoon_note='The dog follows the boy.와 The boy follows the dog.는 단어는 같은데 뜻이 완전히 달라. 영어는 **순서**가 뜻을 정해!
기본 순서는 **주어(S) + 동사(V) (+ 목적어(O))**. I like apples. / She reads books. / They have a dog. 그리고 I run.이나 The baby sleeps.처럼 목적어가 없는 문장도 있어.', updated_at=now() where lesson_number=2;
update grammar_lessons set cartoon='[{"src": "/grammar/03_1.webp", "caption": "도입 만화"}, {"src": "/grammar/03_2.webp", "caption": "핵심 만화"}]'::jsonb, cartoon_note='주어는 **누가**, 동사는 **무엇을 해 / 어때**! The thief runs away.에서 **The thief 전체가 주어**, **runs가 동사**야. away는 ''멀리''라는 뜻을 더해 주는 말이야.
The cat sleeps.도 The cat이 주어, sleeps가 동사. 💡 He is happy.의 **is**처럼 행동이 아니라 **상태**를 나타내는 동사도 있어.', updated_at=now() where lesson_number=3;
update grammar_lessons set cartoon='[{"src": "/grammar/04_1.webp", "caption": "도입 만화"}, {"src": "/grammar/04_2.webp", "caption": "핵심 만화"}]'::jsonb, cartoon_note='평서문은 **사실·생각**을, 의문문은 **질문**을, 부정문은 **아니라고**, 명령문은 **시키거나 부탁**을, 감탄문은 **놀람·기쁨**을 말해.
I like cats. / Do you like cats? / I don''t like cats. / Be quiet! / What a cute cat!

🔎 **만화 바로잡기**: 의문문 Do you like cats?의 뜻은 ''**너는** 고양이를 좋아하니?''야(만화에는 ''나는''이라고 잘못 써 있어). 그리고 Wow!는 놀람을 나타내는 말이지만 그 자체로는 문장이 아니야. 감탄문은 **What a cute cat!**, **How cute!**처럼 What이나 How로 만들어. 오늘 개념에서 자세히 배워 보자!', updated_at=now() where lesson_number=4;
