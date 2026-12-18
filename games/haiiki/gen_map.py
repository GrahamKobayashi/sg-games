# 灰域 HAIIKI の地図生成（決定的）。出力: src/maps.js と maps.txt
import random
R = random.Random(7)
Wd, H = 96, 80
g = [['.'] * Wd for _ in range(H)]
fl = [['c'] * Wd for _ in range(H)]  # 床: c=コンクリ a=舗装 g=草 d=土 s=砂利

def inb(x, z): return 0 <= x < Wd and 0 <= z < H
def put(x, z, ch):
    if inb(x, z): g[z][x] = ch
def rect(x0, z0, w, h, ch):
    for z in range(z0, z0 + h):
        for x in range(x0, x0 + w): put(x, z, ch)
def floor(x0, z0, w, h, f):
    for z in range(z0, z0 + h):
        for x in range(x0, x0 + w):
            if inb(x, z): fl[z][x] = f
def bld(x0, z0, w, h, wall='#', doors=(), wins=(), light=True):
    rect(x0, z0, w, h, ',')
    for x in range(x0, x0 + w): put(x, z0, wall); put(x, z0 + h - 1, wall)
    for z in range(z0, z0 + h): put(x0, z, wall); put(x0 + w - 1, z, wall)
    for (x, z) in wins: put(x, z, 'G')
    for (x, z) in doors: put(x, z, ',')
    if light:
        for lx in range(x0 + 3, x0 + w - 2, 6):
            for lz in range(z0 + 2, z0 + h - 1, 5):
                if g[lz][lx] == ',': put(lx, lz, 'o')
def hwall(x0, x1, z, ch='#', gaps=()):
    for x in range(x0, x1 + 1):
        if x not in gaps: put(x, z, ch)
def vwall(x, z0, z1, ch='#', gaps=()):
    for z in range(z0, z1 + 1):
        if z not in gaps: put(x, z, ch)
def scatter(x0, z0, w, h, ch, n, on='.'):
    k = 0
    while k < n:
        x, z = R.randrange(x0, x0 + w), R.randrange(z0, z0 + h)
        if inb(x, z) and g[z][x] == on: put(x, z, ch); k += 1

# ---- 海（南と東） ----
for z in range(H):
    for x in range(Wd):
        if (z >= 73 and x >= 14) or (x >= 91 and z >= 34) or (z >= 76):
            g[z][x] = '~'
# 灯台の岬
rect(76, 58, 15, 18, '.'); floor(76, 58, 15, 18, 's')
rect(79, 76, 9, 2, '.'); floor(79, 76, 9, 2, 's')
# 桟橋
rect(35, 73, 4, 6, '.'); floor(35, 73, 4, 6, 'a')
rect(58, 73, 3, 4, '.'); floor(58, 73, 3, 4, 'a')

# ---- 道路 ----
def road_h(z, x0, x1, w=2):
    for zz in range(z, z + w):
        for x in range(x0, x1 + 1):
            if inb(x, zz) and g[zz][x] == '.': fl[zz][x] = 'a'
def road_v(x, z0, z1, w=2):
    for xx in range(x, x + w):
        for z in range(z0, z1 + 1):
            if inb(xx, z) and g[z][xx] == '.': fl[z][xx] = 'a'
# 林（北西）は草
floor(0, 0, 30, 32, 'g'); floor(0, 32, 4, 30, 'g')

# ---- 北西: 杉林と猟師小屋 ----
bld(8, 9, 8, 6, 'W', doors=[(11, 14)], wins=[(8, 11), (15, 11)])
put(9, 10, 'x'); put(14, 10, 'w'); put(9, 13, 'j')
scatter(0, 0, 28, 30, 'T', 62); scatter(0, 0, 28, 30, 'u', 75)
scatter(0, 32, 4, 28, 'T', 18); scatter(0, 32, 4, 28, 'u', 10)
for (x, z) in [(20, 6), (5, 22), (24, 20), (13, 25), (3, 5)]: put(x, z, 'J')
# 林道（北の脱出）
for z in range(0, 31):
    for x in (13, 14):
        g[z][x] = '.'; fl[z][x] = 'd'
for x in range(13, 29):
    for z in (24, 25):
        if g[z][x] in 'Tu': g[z][x] = '.'
        fl[z][x] = 'd'

# ---- 北: 工場 ----
floor(32, 2, 30, 26, 'c')
bld(35, 5, 24, 13, '#', doors=[(46, 17), (47, 17), (35, 10), (58, 12)], wins=[(40, 5), (52, 5)])
for x in (41, 47, 53):
    for z in (8, 13): put(x, z, 'I')
rect(38, 7, 2, 2, 'C'); rect(49, 14, 3, 2, 'C')
for (x, z) in [(37, 7), (44, 9), (56, 7), (50, 9), (37, 15), (55, 15)]: put(x, z, 'd')
put(43, 6, 'w'); put(57, 16, 'x'); put(36, 16, 'J'); put(52, 11, 'j'); put(45, 13, 'x')
put(56, 10, '!')  # 配電盤
# 事務棟
bld(35, 19, 9, 6, 'B', doors=[(39, 19)], wins=[(37, 24), (41, 24)])
put(36, 20, 'j'); put(42, 20, '$'); put(36, 23, 'd'); put(42, 23, 'm')
# コンテナ置き場
rect(47, 20, 4, 2, 'C'); rect(53, 20, 4, 2, 'C'); rect(47, 24, 2, 3, 'C'); rect(53, 24, 4, 2, 'C')
put(51, 23, 'x'); put(57, 23, 'J')
hwall(32, 61, 2, 'f', gaps=(46, 47)); vwall(32, 2, 28, 'f', gaps=(10, 11, 20, 21))
vwall(61, 2, 28, 'f', gaps=(12, 13, 22))
put(46, 2, '.'); put(47, 2, '.')

# ---- 北東: 操車場 ----
floor(64, 0, 32, 30, 's')
for (z, x0, x1) in [(5, 68, 82), (9, 70, 90), (13, 66, 79), (13, 83, 92), (17, 68, 88)]:
    rect(x0, z, x1 - x0 + 1, 2, 'R')
bld(84, 21, 9, 7, 'B', doors=[(88, 21)], wins=[(84, 24), (92, 24)])
put(85, 22, 'j'); put(91, 22, 'w'); put(85, 26, 'x'); put(91, 26, 'm')
for (x, z) in [(66, 3), (86, 3), (67, 22), (78, 22), (74, 26)]: put(x, z, 'J')
put(80, 8, 'x'); put(66, 16, 'x')
scatter(64, 0, 31, 30, 'c', 10); scatter(64, 0, 31, 30, 's', 8)
hwall(64, 95, 0, 'f');

# ---- 西: 学校 ----
floor(4, 34, 24, 26, 'c')
bld(5, 37, 21, 15, 'B', doors=[(15, 51), (16, 51), (25, 44)], wins=[(8, 37), (12, 37), (19, 37), (23, 37), (5, 41), (5, 47)])
hwall(6, 24, 43, 'B', gaps=(9, 10, 15, 16, 21, 22)); hwall(6, 24, 46, 'B', gaps=(9, 10, 15, 16, 21, 22))
vwall(12, 38, 42, 'B'); vwall(19, 38, 42, 'B'); vwall(12, 47, 50, 'B'); vwall(19, 47, 50, 'B')
for (x0, z0) in [(6, 38), (13, 38), (20, 38), (6, 47), (13, 47), (20, 47)]:
    for dx in range(0, 5, 2):
        for dz in range(1, 4, 2):
            if g[z0 + dz][x0 + dx] == ',': put(x0 + dx, z0 + dz, 'd')
put(7, 42, 'j'); put(14, 38, 'm'); put(23, 38, 'j'); put(7, 50, 'x'); put(17, 50, 'j'); put(24, 50, 'w'); put(24, 45, 'q')
put(8, 44, 'o'); put(15, 44, 'o'); put(22, 44, 'o')
scatter(4, 52, 22, 6, 'p', 5); scatter(4, 52, 22, 6, 'k', 1)
put(6, 54, 'J')

# ---- 中央: 商店街 ----
road_h(30, 0, 90); road_v(28, 0, 72); road_v(63, 0, 60)
road_h(41, 28, 64); road_v(45, 30, 56); road_h(55, 0, 64)
for i, x0 in enumerate([31, 38, 50, 57]):
    w = 6 if x0 != 57 else 6
    bld(x0, 33, w, 7, 'B', doors=[(x0 + 2, 39)], wins=[(x0 + 1, 39), (x0 + 4, 39)])
    put(x0 + 1, 34, ['j', 'm', 'j', 'x'][i]); put(x0 + 4, 35, ['x', 'j', '$', 'j'][i])
    put(x0 + 3, 39, 'N') if i % 2 == 0 else None
for i, x0 in enumerate([31, 38, 50, 57]):
    bld(x0, 44, 6, 7, 'B', doors=[(x0 + 3, 44)], wins=[(x0 + 1, 44), (x0 + 4, 44)])
    put(x0 + 1, 49, ['w', 'j', 'm', 'j'][i]); put(x0 + 4, 48, ['j', 'x', 'j', 'q'][i])
    put(x0 + 2, 44, 'N') if i % 2 == 1 else None
for (x, z) in [(37, 43), (44, 36), (49, 43), (56, 36)]: put(x, z, 'v')
for (x, z) in [(33, 41), (52, 42), (46, 33), (45, 48)]: rect(x, z, 2, 1, 'k') if z in (41, 42) else rect(x, z, 1, 2, 'k')
for x in range(30, 63, 6): put(x, 40, 'L')
put(41, 52, 'J'); put(55, 52, 'J')
# 地下水路のマンホール（中央の脱出）
put(47, 53, '.')

# ---- 東: 団地 ----
floor(66, 31, 24, 26, 'c')
for z0 in (33, 44):
    bld(67, z0, 21, 8, 'B', doors=[(77, z0 + 7), (67, z0 + 3)], wins=[(70, z0), (74, z0), (80, z0), (84, z0), (87, z0 + 3)])
    for x in (72, 77, 82): vwall(x, z0 + 1, z0 + 6, 'W', gaps=(z0 + 4,))
    put(68, z0 + 1, 'j'); put(74, z0 + 6, 'x'); put(76, z0 + 1, 'm'); put(79, z0 + 6, 'j'); put(84, z0 + 1, 'j'); put(86, z0 + 6, '$' if z0 == 44 else 'q')
    put(69, z0 + 5, 'd'); put(81, z0 + 2, 'd')
scatter(66, 52, 22, 4, 'p', 4); scatter(66, 41, 22, 3, 'k', 2); put(70, 42, 'J')
for x in range(66, 90, 7): put(x, 31, 'L')

# ---- 南: 港 ----
floor(14, 56, 62, 18, 'c')
for (x0, z0, w, h) in [(18, 60, 4, 2), (18, 64, 4, 2), (24, 60, 2, 4), (30, 66, 4, 2), (30, 60, 2, 3),
                       (40, 59, 2, 4), (44, 65, 4, 2), (44, 68, 4, 2), (72, 60, 2, 4), (72, 66, 3, 2)]:
    rect(x0, z0, w, h, 'C')
# 保税倉庫（番人の根城）
bld(51, 58, 18, 12, '#', doors=[(59, 58), (60, 58), (51, 64), (68, 66)], wins=[(55, 69), (64, 69)])
vwall(57, 59, 68, 'B', gaps=(62, 63)); hwall(52, 56, 64, 'B', gaps=(54,))
put(52, 59, '$'); put(53, 68, 'w'); put(55, 66, 'x'); put(65, 59, 'x'); put(66, 68, 'w'); put(62, 66, 'j'); put(56, 59, 'm')
rect(61, 61, 2, 2, 'c'); rect(64, 64, 1, 2, 's')
put(60, 63, 'K')
for (x, z) in [(22, 68), (36, 63), (48, 61), (28, 71), (70, 71)]: put(x, z, 'J')
put(26, 66, 'x'); put(42, 70, 'q'); put(34, 58, 'x')
scatter(14, 56, 60, 17, 'c', 14); scatter(14, 56, 60, 17, 's', 10); scatter(14, 56, 60, 17, 'b', 5)
for x in range(16, 75, 8): put(x, 72, 'L')
# 灯台
rect(82, 66, 4, 4, '#'); put(83, 69, ',')
rect(83, 67, 2, 2, ',')
put(83, 67, 'o'); put(84, 68, 'x')
scatter(76, 58, 15, 16, 'u', 14); scatter(76, 58, 15, 16, 'T', 6); scatter(76, 58, 15, 16, 's', 4)
put(80, 62, 'J')

# ---- 散らし（遮蔽） ----
scatter(30, 26, 34, 6, 'c', 6); scatter(30, 50, 34, 6, 'c', 6); scatter(64, 28, 26, 4, 's', 4)
scatter(28, 0, 4, 72, 'b', 3); scatter(0, 28, 90, 4, 'k', 4)
for z in range(4, 72, 9): put(30, z, 'L') if g[z][30] == '.' else None


# ---- 2階・高所（上の層）: '=' 床 '#' 壁 'G' 窓 'h' 腰壁 ／ 入れ物 x j m w $ q ----
up = [['.'] * Wd for _ in range(H)]
STAIRS = []  # (x0, z0, dx, dz, len, width) 下端の角から dx,dz 方向へ上る
def uput(x, z, ch):
    if inb(x, z): up[z][x] = ch
def stair(x0, z0, dx, dz, n, w=1):
    STAIRS.append((x0, z0, dx, dz, n, w))
    for k in range(n):
        for j in range(w):
            x = x0 + dx * k + (j if dz else 0); z = z0 + dz * k + (j if dx else 0)
            g[z][x] = '.'
# 工場: 外壁を2階分の高さに、北側に渡り廊下、東の内壁沿いに階段
for x in range(35, 59): uput(x, 5, '#'); uput(x, 17, '#')
for z in range(5, 18): uput(35, z, '#'); uput(58, z, '#')
for x in range(36, 58):
    for z in (6, 7): uput(x, z, '=')
g[12][58] = '#'; g[15][58] = ','
stair(57, 13, 0, -1, 6)
uput(50, 6, 'w'); uput(39, 6, 'x')
for x in (40, 52): uput(x, 5, 'G')
# 団地（北棟）: 2階建て。南の外階段から上がる
x0, z0, w, h = 67, 33, 21, 8
for x in range(x0, x0 + w):
    for z in range(z0, z0 + h):
        edge = x in (x0, x0 + w - 1) or z in (z0, z0 + h - 1)
        uput(x, z, '#' if edge else '=')
for x in (70, 74, 80, 84): uput(x, z0, 'G')
uput(87, z0 + 3, 'G'); uput(67, z0 + 3, 'G'); uput(72, z0 + 7, 'G')
for x in (72, 77, 82):
    for z in range(z0 + 1, z0 + 7):
        if z != z0 + 4: uput(x, z, '#')
uput(86, z0 + 7, '=')  # 2階の出入口
for x in range(79, 88):
    for z in (41, 42):
        if g[z][x] not in '.,': g[z][x] = '.'
stair(80, 41, 1, 0, 6)
uput(86, 41, '=')
uput(68, 34, 'j'); uput(76, 39, 'x'); uput(85, 34, '$'); uput(79, 34, 'm'); uput(73, 39, 'q'); uput(81, 39, 'h'); uput(70, 37, 'h')
# 操車場の見張り台
for x in range(69, 74):
    for z in range(26, 29):
        g[z][x] = '.' if g[z][x] not in 'RB' else g[z][x]
        uput(x, z, '=')
stair(69, 20, 0, 1, 6)
for (x, z) in [(70, 28), (71, 28), (73, 28), (73, 27)]: uput(x, z, 'h')
for (x, z) in [(69, 28), (73, 26)]: g[z][x] = 'I'
uput(72, 26, 'w')

# ---- 出現地点 ----
for (x, z) in [(22, 2), (3, 28), (2, 46), (6, 60), (31, 1), (70, 2), (94, 18), (88, 30), (22, 72), (80, 57)]:
    put(x, z, 'P')
for (x, z) in [(20, 12), (44, 11), (40, 22), (74, 11), (88, 24), (14, 41), (17, 49), (35, 42), (55, 47), (47, 36),
               (72, 37), (84, 47), (24, 63), (38, 67), (46, 62), (82, 64), (12, 18), (60, 30)]:
    put(x, z, 'Q')
for (x, z) in [(2, 14), (93, 26), (34, 70), (64, 52)]: put(x, z, 'Y')

# ---- 脱出地点 1..6 ----
EX = {'1': (13, 1), '2': (94, 6), '3': (1, 44), '4': (36, 77), '5': (83, 76), '6': (47, 53)}
for k, (x, z) in EX.items(): g[z][x] = k

rows = [''.join(r) for r in g]
frows = [''.join(r) for r in fl]
open('/home/claude/haiiki/maps.txt', 'w').write('\n'.join(rows) + '\n\n' + '\n'.join(frows))
urows = [''.join(r) for r in up]
js = 'const UPSRC=' + repr('\n'.join(urows)).replace("'", '"') + ';\nconst STAIRS=' + repr([list(t) for t in STAIRS]) + ';\n'
js += 'const MAPSRC=' + repr('\n'.join(rows)).replace("'", '"') + ';\nconst FLOORSRC=' + repr('\n'.join(frows)).replace("'", '"') + ';\n'
open('/home/claude/haiiki/src/maps.js', 'w').write(js)
print('\n'.join(urows[0:45]))
print('\n'.join(rows))
