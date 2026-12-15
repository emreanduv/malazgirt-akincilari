import sys,re,subprocess
src,dil,out=sys.argv[1],sys.argv[2],sys.argv[3]
AD=['basla','hucum','ok','bozgun','kale','serbet','zafer','ganimet']
r=subprocess.run(['ffmpeg','-hide_banner','-i',src,'-af','silencedetect=noise=-38dB:d=0.45','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',r)];en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',r)]
dur=float(re.search(r'Duration: (\d+):(\d+):([\d.]+)',r).group(3))+60*int(re.search(r'Duration: (\d+):(\d+)',r).group(2))
gaps=[(a,b) for a,b in zip(st,en) if a>0.3]
assert len(gaps)==7,(len(gaps),gaps)
cuts=[0]+[(a+b)/2 for a,b in gaps]+[dur]
for i,ad in enumerate(AD):
    a,b=cuts[i],cuts[i+1]
    f=f'{out}/vox-{dil}-{ad}.ses'
    subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-ss',f'{a:.3f}','-to',f'{b:.3f}','-i',src,'-af',
      'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,afade=t=in:d=0.02,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100',
      '-ac','1','-c:a','aac','-b:a','96k','-f','ipod',f],check=True)
    print(ad,round(b-a,2))
