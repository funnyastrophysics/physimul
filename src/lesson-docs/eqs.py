# 한글 수식 편집기 문법. (스크립트, 크기 추정용 글자 수, 분수 있음, 뒤에 붙일 보통 글자)
EQ = [
 ('x = v_0 cos theta ` t ,~~~~ y = v_0 sin theta ` t - {1} over {2} g t^2', 34, True, ''),
 ('a = {v^2} over {r} ,~~~~ F = m {v^2} over {r} ,~~~~ T = {2 pi r} over {v}', 26, True, ''),
 ('{T^2} over {a^3} = {4 pi^2} over {GM} ,~~~~ v_{"원 궤도"} = sqrt {{GM} over {r}} ,~~~~ v_{"탈출"} = sqrt {{2GM} over {R}}', 44, True, ''),
 ('R_s = {2GM} over {c^2}', 10, True, '  (슈바르츠실트 반지름)'),
 ('PV = nRT ,~~~~ Q = DELTA U + W', 22, False, ''),
 ('e = {W} over {Q_1} = {Q_1 - Q_2} over {Q_1} = 1 - {Q_2} over {Q_1} < 1', 30, True, ''),
 ('F = -kx ,~~~~ T = 2 pi sqrt {{m} over {k}}', 20, True, ''),
 ("f' = f {v} over {v -+ v_s}", 13, True, '   (다가오면 −, 멀어지면 +)'),
]
