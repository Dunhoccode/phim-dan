#!/usr/bin/env bash
# Tạo các hiệu ứng âm thanh ngắn bằng ffmpeg (không cần tải gì từ mạng).
# Kết quả nằm trong public/sfx/. Chỉ cần chạy lại nếu muốn đổi âm thanh.
set -e
cd "$(dirname "$0")/../public/sfx"
A="-ar 48000 -ac 1 -y -v error"
ffmpeg -f lavfi -i "anoisesrc=d=0.55:c=pink:a=0.9" -af "highpass=f=250,lowpass=f=5000,afade=t=in:d=0.22,afade=t=out:st=0.22:d=0.33,volume=0.9" $A whoosh.wav
ffmpeg -f lavfi -i "aevalsrc='sin(2*PI*(520+700*exp(-28*t))*t)*exp(-22*t)':d=0.16" -af "volume=0.8" $A pop.wav
ffmpeg -f lavfi -i "aevalsrc='0.55*sin(2*PI*1318.5*t)*exp(-4*t)+0.35*sin(2*PI*1975.5*t)*exp(-5*t)+0.2*sin(2*PI*2637*t)*exp(-7*t)':d=1.0" -af "afade=t=in:d=0.004" $A ting.wav
ffmpeg -f lavfi -i "aevalsrc='0.9*sin(2*PI*68*t)*exp(-13*t)+0.5*(random(0)*2-1)*exp(-45*t)':d=0.4" -af "lowpass=f=2500" $A stamp.wav
ffmpeg -f lavfi -i "aevalsrc='0.7*sin(2*PI*2300*t)*exp(-70*t)+0.3*sin(2*PI*3400*t)*exp(-90*t)':d=0.07" $A tick.wav
ffmpeg -f lavfi -i "anoisesrc=d=1.8:c=white:a=0.5" -af "highpass=f=2500,lowpass=f=9000,afade=t=in:d=0.25,afade=t=out:st=1.3:d=0.5,volume=0.6" $A hiss.wav
ffmpeg -f lavfi -i "aevalsrc='(0.55*sin(2*PI*46*t)+0.3*sin(2*PI*92*t+1)+0.15*sin(2*PI*138*t))*(0.75+0.25*sin(2*PI*9*t))':d=3.2" -af "lowpass=f=400,afade=t=in:d=0.5,afade=t=out:st=2.2:d=1.0,volume=0.9" $A engine.wav
ffmpeg -f lavfi -i "anoisesrc=d=0.8:c=pink:a=0.8" -af "bandpass=f=2600:width_type=h:w=1800,tremolo=f=13:d=0.85,afade=t=in:d=0.05,afade=t=out:st=0.6:d=0.2,volume=0.8" $A scribble.wav
ffmpeg -f lavfi -i "anoisesrc=d=0.35:c=pink:a=0.8" -af "bandpass=f=1600:width_type=h:w=2400,afade=t=in:d=0.03,afade=t=out:st=0.08:d=0.27,volume=0.9" $A paper.wav
ffmpeg -f lavfi -i "aevalsrc='0.6*sin(2*PI*1700*t)*exp(-80*t)+0.6*(random(0)*2-1)*exp(-120*t)+0.4*sin(2*PI*900*(t-0.05))*exp(-60*(t-0.05))*gte(t,0.05)':d=0.2" $A click.wav
ffmpeg -f lavfi -i "anoisesrc=d=1.2:c=pink:a=0.6" -af "bandpass=f=1100:width_type=h:w=900,tremolo=f=7:d=0.9,afade=t=in:d=0.1,afade=t=out:st=0.8:d=0.4,volume=0.7" $A brush.wav
ffmpeg -f lavfi -i "aevalsrc='0.5*sin(2*PI*880*t)*exp(-3*t)+0.4*sin(2*PI*1320*t)*exp(-3.5*t)+0.3*sin(2*PI*1760*t)*exp(-4*t)':d=1.4" -af "afade=t=in:d=0.005" $A success.wav
ls -la
# --- âm thanh môi trường nhẹ (không phải nhạc) ---
ffmpeg -f lavfi -i "anoisesrc=d=12:c=brown:a=0.6" -f lavfi -i "aevalsrc='0.25*sin(2*PI*100*t)+0.12*sin(2*PI*200*t)+0.5*exp(-30*mod(t,0.6))*sin(2*PI*140*t)':d=12" -filter_complex "[0]lowpass=f=320[a];[a][1]amix=inputs=2:weights=1 0.8,afade=t=in:d=0.4,afade=t=out:st=11.2:d=0.8,volume=0.9" $A nha_may.wav
ffmpeg -f lavfi -i "anoisesrc=d=13:c=pink:a=0.25" -f lavfi -i "aevalsrc='0.35*sin(2*PI*4600*t)*(0.5+0.5*sin(2*PI*28*t))*lt(mod(t,0.9),0.18)+0.25*sin(2*PI*5200*t)*(0.5+0.5*sin(2*PI*31*t))*lt(mod(t+0.45,1.3),0.15)':d=13" -filter_complex "[0]lowpass=f=600[a];[a][1]amix=inputs=2:weights=1 0.7,afade=t=in:d=0.5,afade=t=out:st=12:d=1,volume=0.9" $A dem.wav
ffmpeg -f lavfi -i "anoisesrc=d=18:c=pink:a=0.12" -f lavfi -i "aevalsrc='0.5*sin(2*PI*2600*t)*exp(-90*mod(t,1))+0.3*sin(2*PI*1900*t)*exp(-90*mod(t+0.5,1))':d=18" -filter_complex "[0]lowpass=f=900[a];[a][1]amix=inputs=2:weights=1 0.8,afade=t=in:d=0.5,afade=t=out:st=17:d=1" $A bep.wav
ffmpeg -f lavfi -i "aevalsrc='(0.4*sin(2*PI*1320*t)+0.3*sin(2*PI*1760*t))*(0.5+0.5*sin(2*PI*18*t))*lt(mod(t,0.9),0.55)':d=1.8" -af "afade=t=in:d=0.02,afade=t=out:st=1.5:d=0.3" $A chuong.wav
ls -la
