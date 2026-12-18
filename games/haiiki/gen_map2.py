# 灰域 HAIIKI 第二の地図「沈み谷」(決定的)。出力: src/maps2.js と maps2.txt
# 144x112m。北にダム湖と堤体(上を歩ける)、谷の真ん中を川が南北に流れ、橋は3本。
import random
R = random.Random(11)
Wd, H = 144, 112
g = [['.'] * Wd for _ in range(H)]
fl = [['g'] * Wd for _ in range(H)]  # 床: c=コンクリ a=舗装 g=草 d=土 s=砂利
up = [['.'] * Wd for _ in range(H)]
STAIRS = []

def inb(x, z): return 0 <= x < Wd and 0 <= z < H
def put(x, z, ch):
    if inb(x, z): g[z][x] = ch
def uput(x, z, ch):
    if inb(x, z): up[z][x] = ch
def rect(x0, z0, w, h, ch):
    for z in range(z0, z0 + h):
        for x in range(x0, x0 + w): put(x, z, ch)
def floor(x0, z0, w, h, f):
    for z in range(z0, z0 + h):
        for x in range(x0, x0 + w):
            if inb(x, z): fl[z][x] = f
def bld(x0, z0, w, h, wall='#', doors=(), wins=(), light=True, f='c'):
    rect(x0, z0, w, h, ','); floor(x0, z0, w, h, f)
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
    k = 0; tries = 0
    while k < n and tries < 5000:
        tries += 1
        x, z = R.randrange(x0, x0 + w), R.randrange(z0, z0 + h)
        if inb(x, z) and g[z][x] == on: put(x, z, ch); k += 1
def road_h(z, x0, x1, w=2, f='a'):
    for zz in range(z, z + w):
        for x in range(x0, x1 + 1):
            if inb(x, zz) and g[zz][x] in '.u': fl[zz][x] = f; g[zz][x] = '.'
def road_v(x, z0, z1, w=2, f='a'):
    for xx in range(x, x + w):
        for z in range(z0, z1 + 1):
            if inb(xx, z) and g[z][xx] in '.u': fl[z][xx] = f; g[z][xx] = '.'
def upper_box(x0, z0, w, h, wins=()):
    for x in range(x0, x0 + w):
        for z in range(z0, z0 + h):
            edge = x in (x0, x0 + w - 1) or z in (z0, z0 + h - 1)
            uput(x, z, '#' if edge else '=')
    for (x, z) in wins: uput(x, z, 'G')
def stair(x0, z0, dx, dz, n, w=1):
    STAIRS.append((x0, z0, dx, dz, n, w))
    for k in range(n):
        for j in range(w):
            x = x0 + dx * k + (j if dz else 0); z = z0 + dz * k + (j if dx else 0)
            g[z][x] = '.'; up[z][x] = '.'

# ================= 地形 =================
# ダム湖（北）
for z in range(0, 6):
    for x in range(40, Wd): g[z][x] = '~'
# 川（ダムの放水口から南へ）
RX = 74
for z in range(10, H):
    for x in range(RX, RX + 4): g[z][x] = '~'
# 放水口の周り
rect(72, 10, 8, 2, '~')

# ================= 北西: 鉱山 =================
floor(0, 0, 40, 32, 's'); floor(0, 0, 12, 12, 'd')
# 旧坑道の入口（西の崖、脱出6）
rect(0, 3, 6, 7, '#'); rect(0, 5, 5, 3, ','); put(5, 6, ','); floor(0, 5, 5, 3, 'd'); put(3, 5, 'o')
# 選鉱場（大きな小屋）
bld(8, 13, 17, 11, 'W', doors=[(16, 13), (16, 23), (24, 18)], wins=[(8, 16), (8, 20), (12, 23), (20, 23)])
for (x, z) in [(11, 16), (15, 16), (19, 16), (11, 20), (15, 20), (19, 20)]: put(x, z, 'I')
put(9, 14, 'w'); put(23, 14, 'x'); put(9, 22, 'J'); put(13, 18, 'x'); put(21, 21, 'j')
# ベルトコンベア（列車扱いの長い箱）
rect(25, 17, 9, 1, 'R')
# 変電所（配電盤）
bld(28, 4, 8, 7, 'B', doors=[(31, 10)], wins=[(28, 6), (35, 6)])
put(34, 5, '!'); put(29, 5, 'm'); put(29, 9, 'j')
# 鉱山事務所
bld(12, 2, 10, 7, 'B', doors=[(16, 8), (21, 4)], wins=[(14, 2), (19, 2)])
put(13, 3, '$'); put(20, 7, 'j'); put(13, 7, 'd'); put(18, 3, 'd')
# ずり山（砂利の山）と樽
for (x, z, w, h) in [(28, 22, 3, 2), (33, 26, 2, 3), (4, 26, 3, 2), (24, 27, 2, 2)]: rect(x, z, w, h, 's')
scatter(0, 10, 38, 20, 'b', 6); scatter(0, 10, 38, 20, 'c', 10)
for (x, z) in [(6, 12), (35, 14), (27, 29), (3, 30), (37, 2)]: put(x, z, 'J')
hwall(0, 39, 31, 'f', gaps=(18, 19, 20, 36, 37)); vwall(39, 6, 31, 'f', gaps=(16, 17, 18, 24, 25))

# ================= 北: ダム =================
for x in range(44, 112):
    for z in range(6, 10): g[z][x] = '#'
    fl[6][x] = fl[7][x] = fl[8][x] = fl[9][x] = 'c'
    uput(x, 6, 'h'); uput(x, 7, '='); uput(x, 8, '='); uput(x, 9, 'h')
for x in (58, 59, 92, 93): uput(x, 9, '=')  # 見下ろせる張り出し（腰壁の切れ目）
for x in (58, 59, 92, 93): uput(x, 10, 'h')
for x in (58, 59, 92, 93): g[10][x] = 'I'
floor(36, 6, 8, 4, 'c'); floor(112, 6, 8, 4, 'c')
stair(38, 7, 1, 0, 6, 2)
stair(117, 7, -1, 0, 6, 2)
uput(70, 7, 'x'); uput(100, 8, 'q')
# 堤体の下: 放水口の機械室
bld(62, 10, 9, 6, '#', doors=[(66, 15)], wins=[(64, 15)])
put(63, 11, 'w'); put(69, 11, 'j')
bld(81, 10, 9, 6, '#', doors=[(85, 15)], wins=[(87, 15)])
put(82, 11, 'x'); put(88, 11, 'm')

# ================= 北東: 管理所とヘリポート =================
floor(112, 6, 32, 26, 'c')
bld(122, 9, 14, 9, 'B', doors=[(122, 13), (128, 17)], wins=[(125, 9), (131, 9), (135, 13), (133, 17)])
vwall(128, 10, 16, 'W', gaps=(13,))
put(123, 10, 'j'); put(127, 10, 'd'); put(129, 10, 'm'); put(134, 10, 'x'); put(134, 16, 'd'); put(123, 16, 'j')
upper_box(122, 9, 14, 9, wins=[(125, 9), (131, 9), (135, 13), (128, 17)])
for z in range(10, 17):
    if z != 13: uput(128, z, '#')
uput(124, 17, '=')
stair(124, 23, 0, -1, 6)
uput(126, 10, '$'); uput(133, 15, 'w'); uput(130, 11, 'j')
# ヘリポート
floor(127, 20, 9, 7, 'a')
put(116, 26, 'k'); put(117, 26, 'k'); put(139, 20, 'b'); put(140, 20, 'b'); put(139, 28, 'J')
hwall(112, 143, 31, 'f', gaps=(120, 121, 122, 140))

# ================= 道路 =================
road_h(40, 0, 143)            # 谷の旧道（東西）
road_v(60, 10, 111)           # 西岸の南北道
road_v(92, 10, 111)           # 東岸の南北道
road_h(97, 0, 143, 3)         # 国道
road_h(66, 40, 110, 1, 'c')   # 川沿いの小道
# 橋
for (z, w) in [(40, 2), (66, 1), (97, 3)]:
    for zz in range(z, z + w):
        for x in range(RX - 1, RX + 5): g[zz][x] = '.'; fl[zz][x] = 'a'
    for x in range(RX - 1, RX + 5):
        if g[z - 1][x] == '~': put(x, z - 1, 'f')
        if g[z + w][x] == '~': put(x, z + w, 'f')

# ================= 西: 杉林と神社 =================
floor(0, 32, 38, 44, 'g'); floor(0, 50, 38, 4, 'd')
scatter(0, 32, 37, 7, 'T', 14); scatter(0, 43, 37, 32, 'T', 70); scatter(0, 32, 37, 43, 'u', 90)
for x in range(0, 38):
    for z in (51, 52):
        if g[z][x] in 'Tu': g[z][x] = '.'
        fl[z][x] = 'd'
# 炭焼き小屋
bld(6, 60, 7, 6, 'W', doors=[(9, 60)], wins=[(12, 62)])
put(7, 64, 'J'); put(11, 64, 'x')
# 神社
floor(20, 56, 12, 12, 's')
for z in range(56, 68):
    for x in range(20, 32):
        if g[z][x] in 'Tu': g[z][x] = '.'
bld(23, 57, 7, 6, 'W', doors=[(26, 62)], wins=[], light=True)
put(24, 58, '$'); put(28, 58, 'j')
put(24, 65, 'I'); put(28, 65, 'I')  # 鳥居
put(21, 66, 'J'); put(31, 60, 'J')
for (x, z) in [(4, 36), (30, 46), (14, 72), (34, 70)]: put(x, z, 'J')

# ================= 西岸の町（旅館・商店・寺） =================
floor(40, 12, 33, 62, 'c')
# 旅館（2階建て）
bld(42, 16, 16, 11, 'W', doors=[(49, 26), (50, 26), (57, 20)], wins=[(45, 16), (53, 16), (42, 20), (45, 26), (54, 26)])
hwall(43, 56, 21, 'W', gaps=(47, 48, 52, 53))
vwall(50, 17, 20, 'W', gaps=(18,)); vwall(47, 22, 25, 'W', gaps=(23,))
put(43, 17, 'j'); put(56, 17, 'm'); put(53, 23, 'x'); put(56, 25, 'q'); put(48, 17, 'd')
upper_box(42, 16, 16, 11, wins=[(45, 16), (49, 16), (53, 16), (42, 21), (57, 22), (46, 26), (53, 26)])
hwall_u = [(x, 21) for x in range(43, 57) if x not in (47, 48, 52, 53)]
for (x, z) in hwall_u: uput(x, z, '#')
for z in range(17, 21): uput(50, z, '#')
uput(50, 18, '=')
stair(43, 25, 0, -1, 6)
uput(43, 20, '=')
uput(44, 17, '$'); uput(55, 18, 'j'); uput(55, 24, 'w'); uput(51, 24, 'q'); uput(46, 23, 'h')
# 商店（旧道の北と南）
for i, x0 in enumerate([40, 47, 54, 63]):
    bld(x0, 32, 6, 7, 'B', doors=[(x0 + 2, 38)], wins=[(x0 + 1, 38), (x0 + 4, 38)])
    put(x0 + 1, 33, ['j', 'm', 'x', 'j'][i]); put(x0 + 4, 34, ['x', 'j', 'j', '$'][i])
    if i % 2 == 0: put(x0 + 3, 38, 'N')
for i, x0 in enumerate([40, 47, 54, 63]):
    bld(x0, 43, 6, 7, 'B', doors=[(x0 + 3, 43)], wins=[(x0 + 1, 43), (x0 + 4, 43)])
    put(x0 + 1, 48, ['w', 'j', 'm', 'q'][i]); put(x0 + 4, 47, ['j', 'x', 'j', 'j'][i])
    if i % 2 == 1: put(x0 + 2, 43, 'N')
for (x, z) in [(46, 36), (53, 46), (62, 35)]: put(x, z, 'v')
for x in range(41, 72, 7): put(x, 39, 'L')
# 寺
floor(42, 52, 16, 14, 's')
bld(45, 54, 10, 8, 'W', doors=[(49, 61), (50, 61)], wins=[(45, 57), (54, 57)])
put(46, 55, '$'); put(53, 55, 'j'); put(46, 60, 'x'); put(50, 56, 'I')
for (x, z) in [(43, 53), (56, 53), (43, 64), (56, 64)]: put(x, z, 'T')
put(48, 64, 'J')
# 墓地
for z in range(68, 74, 2):
    for x in range(42, 58, 2): put(x, z, 'p')
scatter(40, 12, 33, 60, 'c', 8); scatter(40, 12, 33, 60, 'k', 3)
for (x, z) in [(66, 22), (70, 56), (64, 70)]: put(x, z, 'J')

# ================= 東岸の町（役場・商店・銭湯） =================
floor(79, 12, 32, 62, 'c')
bld(80, 17, 16, 10, 'B', doors=[(87, 26), (88, 26), (80, 21)], wins=[(83, 17), (91, 17), (95, 21), (83, 26)])
hwall(81, 94, 21, 'B', gaps=(84, 85, 90, 91)); vwall(87, 17, 20, 'B', gaps=(19,))
put(81, 18, '$'); put(94, 18, 'j'); put(86, 18, 'd'); put(89, 18, 'd'); put(82, 24, 'x'); put(93, 24, 'm'); put(90, 23, 'd')
for i, x0 in enumerate([79, 86, 97, 104]):
    bld(x0, 32, 6, 7, 'B', doors=[(x0 + 2, 38)], wins=[(x0 + 1, 38), (x0 + 4, 38)])
    put(x0 + 1, 33, ['x', 'j', 'm', 'j'][i]); put(x0 + 4, 34, ['j', 'q', 'j', 'x'][i])
    if i % 2 == 1: put(x0 + 3, 38, 'N')
for i, x0 in enumerate([79, 86, 97, 104]):
    bld(x0, 43, 6, 7, 'B', doors=[(x0 + 3, 43)], wins=[(x0 + 1, 43), (x0 + 4, 43)])
    put(x0 + 1, 48, ['j', 'x', 'w', 'j'][i]); put(x0 + 4, 47, ['m', 'j', 'j', '$'][i])
    if i % 2 == 0: put(x0 + 2, 43, 'N')
for x in range(80, 110, 7): put(x, 39, 'L')
# 銭湯
bld(96, 53, 13, 9, 'B', doors=[(99, 53), (105, 53), (96, 57)], wins=[(99, 61), (105, 61)])
vwall(102, 54, 60, 'B', gaps=(57,)); put(98, 54, 'j'); put(107, 54, 'x'); put(98, 60, 'q'); put(107, 60, 'm')
rect(80, 54, 3, 2, 'C'); rect(84, 58, 2, 3, 'C')
scatter(79, 12, 32, 60, 'c', 8); scatter(79, 12, 32, 60, 'k', 3)
for (x, z) in [(82, 30), (108, 28), (88, 70), (100, 70)]: put(x, z, 'J')

# ================= 東: 病院（番人の根城） =================
floor(112, 32, 32, 34, 'c')
bld(114, 36, 26, 24, '#', doors=[(126, 59), (127, 59), (114, 50), (139, 44)], wins=[(118, 36), (124, 36), (130, 36), (136, 36), (114, 42), (139, 52), (118, 59), (134, 59)])
hwall(115, 138, 48, 'B', gaps=(120, 121, 126, 127, 132, 133, 137))
vwall(121, 37, 47, 'B', gaps=(42,)); vwall(130, 37, 47, 'B', gaps=(42,))
vwall(120, 49, 58, 'B', gaps=(53, 54)); vwall(133, 49, 58, 'B', gaps=(53, 54))
put(115, 37, 'm'); put(115, 46, 'j'); put(123, 37, 'm'); put(128, 46, 'x'); put(132, 37, 'm'); put(137, 46, 'w')
put(115, 57, 'd'); put(118, 50, 'j'); put(135, 50, 'm'); put(137, 57, '$'); put(124, 51, 'd'); put(129, 51, 'd'); put(126, 56, 'q')
put(126, 53, 'K')
upper_box(114, 36, 26, 12, wins=[(118, 36), (124, 36), (130, 36), (136, 36), (114, 42), (139, 42), (124, 47)])
for z in range(37, 47):
    if z != 42: uput(121, z, '#'); uput(130, z, '#')
uput(137, 47, '=')
stair(137, 53, 0, -1, 6)
uput(116, 38, '$'); uput(125, 45, 'm'); uput(134, 38, 'w'); uput(128, 39, 'j'); uput(118, 45, 'h'); uput(133, 45, 'h')
# 救急車と駐車場
rect(116, 62, 2, 1, 'k'); rect(122, 62, 2, 1, 'k'); rect(132, 62, 2, 1, 'k')
put(141, 34, 'J'); put(112, 64, 'J')
hwall(112, 143, 66, 'f', gaps=(118, 119, 126, 127, 128, 140))

# ================= 南: 製材所・給油所・食堂・貨物置き場 =================
floor(0, 76, 40, 20, 'd')
for (x0, z0, w, h) in [(4, 80, 6, 2), (4, 84, 6, 2), (4, 88, 6, 2), (13, 80, 2, 6), (17, 80, 2, 6)]: rect(x0, z0, w, h, 'c')
bld(22, 78, 14, 9, 'W', doors=[(28, 86), (29, 86), (22, 82)], wins=[(26, 78), (32, 78)])
for (x, z) in [(25, 81), (29, 81), (33, 81)]: put(x, z, 'I')
put(23, 79, 'x'); put(34, 79, 'w'); put(34, 85, 'j'); put(24, 85, 'J')
put(12, 90, 'J'); put(36, 92, 'x')
scatter(0, 76, 40, 20, 'b', 4)
# 給油所
floor(44, 82, 20, 13, 'a')
bld(46, 83, 9, 6, 'B', doors=[(50, 88)], wins=[(48, 88), (53, 88)])
put(47, 84, 'j'); put(53, 84, 'x'); put(51, 84, '$')
for (x, z) in [(48, 92), (52, 92), (56, 92)]: put(x, z, 'v')
put(58, 85, 'b'); put(59, 85, 'b'); put(62, 90, 'k'); put(63, 90, 'k')
# 食堂（ドライブイン）
floor(80, 80, 30, 15, 'a')
bld(82, 81, 12, 8, 'B', doors=[(87, 88), (93, 84)], wins=[(84, 88), (90, 88)])
put(83, 82, 'm'); put(92, 82, 'j'); put(85, 85, 'd'); put(89, 85, 'd'); put(83, 87, 'x')
for (x, z) in [(98, 83), (102, 83), (106, 86)]: rect(x, z, 2, 1, 'k')
# 貨物置き場
floor(110, 70, 34, 26, 's')
for (x0, z0, w, h) in [(112, 72, 4, 2), (112, 76, 4, 2), (118, 72, 2, 4), (130, 72, 4, 2), (136, 76, 2, 4), (112, 88, 4, 2), (130, 88, 2, 4), (124, 91, 4, 2)]:
    rect(x0, z0, w, h, 'C')
bld(118, 79, 18, 9, '#', doors=[(126, 79), (127, 79), (135, 83)], wins=[(121, 87), (131, 87)])
put(119, 80, 'w'); put(134, 80, 'x'); put(119, 86, 'J'); put(127, 84, 'x'); put(134, 86, 'j')
for (x, z) in [(140, 72), (116, 94), (139, 92)]: put(x, z, 'J')
scatter(110, 70, 34, 24, 'b', 4)
# 国道の渋滞
for (x, z) in [(6, 97), (15, 99), (24, 98), (35, 97), (52, 99), (64, 98), (86, 97), (99, 99), (108, 98), (120, 97), (131, 99)]:
    rect(x, z, 3, 1, 'k')
put(44, 98, 'J'); put(115, 98, 'q')
for x in range(4, 140, 9): put(x, 96, 'L')
# 国道の検問（脱出4）
rect(138, 95, 1, 2, 's'); rect(138, 100, 1, 2, 's'); put(140, 95, 'c'); put(140, 101, 'c')
# 南の畑と農家
floor(0, 101, 144, 11, 'g')
for z in range(103, 111, 2):
    for x in list(range(4, 30)) + list(range(96, 124)):
        if g[z][x] == '.': put(x, z, 'u')
bld(32, 103, 8, 6, 'W', doors=[(35, 103)], wins=[(32, 105)])
put(33, 104, 'j'); put(38, 107, 'x')
bld(126, 103, 8, 6, 'W', doors=[(129, 103)], wins=[(133, 105)])
put(127, 104, 'q'); put(132, 107, 'j')
scatter(40, 101, 34, 10, 'T', 10); scatter(80, 101, 14, 10, 'T', 5)
for (x, z) in [(64, 106), (86, 108)]: put(x, z, 'J')

# 川辺の茂みと見張りの土のう
for z in range(12, H):
    for x in (RX - 1, RX + 4):
        if g[z][x] == '.' and R.random() < .3: put(x, z, 'u')
for (x, z) in [(70, 41), (80, 42), (71, 98), (81, 96)]: put(x, z, 's')
scatter(0, 30, 144, 4, 'k', 3)

# ================= 出現地点 =================
# 開いている脱出地点から32m以上離れた所だけが使われるので、どれも34m以上離しておく
for (x, z) in [(8, 94), (100, 110), (36, 13), (66, 30), (96, 66), (86, 110), (20, 77), (36, 40), (96, 24), (108, 76), (50, 76)]:
    put(x, z, 'P')
Q = [(20, 8), (16, 26), (32, 16), (10, 46), (28, 72), (50, 20), (44, 30), (66, 36), (52, 50), (56, 72),
     (66, 14), (86, 13), (102, 30), (88, 36), (102, 47), (100, 64), (84, 70), (118, 26), (134, 25),
     (118, 52), (130, 40), (124, 70), (126, 85), (140, 84), (100, 90), (86, 92), (56, 90), (30, 90),
     (14, 86), (40, 104), (110, 106), (70, 104)]
for (x, z) in Q: put(x, z, 'Q')
for (x, z) in [(2, 18), (36, 66), (60, 108), (106, 108), (141, 76), (108, 14)]: put(x, z, 'Y')

# ================= 脱出地点 =================
EX = {'1': (1, 51), '2': (40, 110), '3': (142, 27), '4': (141, 98), '5': (131, 23), '6': (2, 6)}
for k, (x, z) in EX.items(): g[z][x] = k; fl[z][x] = fl[z][x]

# ================= 確認: つながっているか =================
SOLID = set('#BWGcsCkb~ITvfRdpxjmw$Jq!N')
def walk(x, z): return inb(x, z) and g[z][x] not in SOLID
from collections import deque
start = (10, 30); seen = {start}; dq = deque([start])
while dq:
    x, z = dq.popleft()
    for dx, dz in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        n = (x + dx, z + dz)
        if n not in seen and walk(*n): seen.add(n); dq.append(n)
bad = []
for z in range(H):
    for x in range(Wd):
        c = g[z][x]
        if c in 'PQYK123456' and (x, z) not in seen: bad.append((c, x, z))
        if c in 'xjmw$Jq!':
            if not any((x + dx, z + dz) in seen for dx, dz in ((1, 0), (-1, 0), (0, 1), (0, -1))): bad.append((c, x, z))
print('unreachable:', bad)
walk_n = sum(1 for z in range(H) for x in range(Wd) if walk(x, z))
print('walkable cells', walk_n, 'reached', len(seen))
import collections
cnt = collections.Counter(c for r in g for c in r)
print({k: cnt[k] for k in 'xjmw$JqPQYL'}, 'upper loot', sum(1 for r in up for c in r if c in 'xjmw$q'))

rows = [''.join(r) for r in g]
frows = [''.join(r) for r in fl]
urows = [''.join(r) for r in up]
open('/home/claude/haiiki/maps2.txt', 'w').write('\n'.join(rows) + '\n\n' + '\n'.join(urows))
q = lambda s: repr(s).replace("'", '"')
js = 'const MAP2={up:' + q('\n'.join(urows)) + ',stairs:' + repr([list(t) for t in STAIRS]) + ',src:' + q('\n'.join(rows)) + ',floor:' + q('\n'.join(frows)) + '};\n'
open('/home/claude/haiiki/src/maps2.js', 'w').write(js)
