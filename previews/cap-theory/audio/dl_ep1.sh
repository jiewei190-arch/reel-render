cd "$(dirname "$0")"; mkdir -p ep1
B="https://elevenlabsusercontent.com/database/workspace/f28beff6034e46758a241f9ba886d7d7/content_generation"
g(){ [ -s "ep1/$1.mp3" ] || curl -s -o "ep1/$1.mp3" "$B/$2/content.mp3?Expires=1796198400&KeyName=assets-cdn-key-1&Signature=$3"; }
g 00_cold_open F3Ml6HYqLOA0Lh0O7LJi/D0FXKyLVVsGv2JeyrWtY 'Der8nr4_iTOHCF1VY9yjtCZzs-4='
g 01_ch1 npcBt2cTo139zTE8BEBm/p24FIGP0qCejaseIDvgZ 'fDRYIXNK20gdNT8yo18sa8dBFKA='
g 02_ch2 spj5e44UuxPo3lJsXbT5/XFLupW2bOSBzxZX1k57L 'axesXVENwgZ6CLXk1QvxFILO55Y='
g 03_ch3 uVRjuNcLYZr2CTIv1fYG/yhr1YrYCZMNjUWcAz8Hd 'XI-daKME2lpd02x4L1lPh3AlwKk='
g 04_ch4 JWKhQf08BhCZxeuGyA7i/yxi52zw3TMtQfB4wJOBs 'yR4Yj-yf0X_1s9zeJxpFM8pz7GU='
g 05_ch5 4dL9atah4O6wZzoHjTG3/TqhacZ11oje3sXp4hUIR 'SmTVZSmlZY49D_RWGBuyp1CLaTM='
g 06_ch6 3frfWzxxUb0t3R0o8tf1/VPeGEZNSTV7RHIj2eQZY 'lT9n5BKPuHQ5J_wA2t-hn8pp1GQ='
g 07_ch7 tx9dNPvBku3a5jXwYI8v/nbTmnKNOMaw3bN4VAdwz 'gtTg5BXqORd6oFkbfroqpWg7kt0='
g 08_ch8 B3Y44mywnOOAThehwiGS/wHNry4HqITEePeRgtp6A 'ZcwB0G3Te1GYKmhhOhA7hBL7tgY='
g 09_ch9 cLY66LEgJ4Ehy9bDo1uP/Vcfgs4FAkXu453HFXSS5 'GqfcTZKP3qW_12ZC57jP96TtOdU='
g 10_ch10 iG2A8V2ziRl5JndR1H4Y/nasjRYxtME8cht6Ecrcj 'Cbmy23ixqZGHGYBbdZf04rnw3Cw='
for f in ep1/*.mp3; do echo "$f $(ffprobe -v error -show_entries format=duration -of csv=p=0 $f)"; done
