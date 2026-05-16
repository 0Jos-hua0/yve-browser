import React, { useState, useEffect } from 'react';

const StatsWidget = () => {
  const [stats, setStats] = useState({ memPercent: 0, cpuPercent: 0, ramText: '...' });

  useEffect(() => {
    let os;
    try {
       os = window.require('os');
    } catch (e) {
       console.warn('Node Integration unavailable for Stats Widget:', e);
       return;
    }

    const getCpuAverage = () => {
      const cpus = os.cpus();
      if (!cpus) return { idle: 0, total: 0 };
      let idle = 0, total = 0;
      cpus.forEach(cpu => {
        for (const type in cpu.times) total += cpu.times[type];
        idle += cpu.times.idle;
      });
      return { idle: idle / cpus.length, total: total / cpus.length };
    };

    let startMeasure = getCpuAverage();

    const interval = setInterval(() => {
      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      const usedMem = totalMem - freeMem;
      const memPercent = Math.round((usedMem / totalMem) * 100);
      const ramText = `${(usedMem / 1024 / 1024 / 1024).toFixed(1)} / ${(totalMem / 1024 / 1024 / 1024).toFixed(1)} GB`;

      const endMeasure = getCpuAverage();
      const idleDiff = endMeasure.idle - startMeasure.idle;
      const totalDiff = endMeasure.total - startMeasure.total;
      const cpuPercent = totalDiff === 0 ? 0 : Math.round(100 - (100 * idleDiff / totalDiff));
      startMeasure = endMeasure;

      setStats({ memPercent, cpuPercent, ramText });
    }, 7000);

    return () => clearInterval(interval);
  }, []);

  const getColor = (pct) => {
    if (pct < 60) return 'bg-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.5)]';
    if (pct < 80) return 'bg-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]';
    return 'bg-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]';
  };

  return (
    <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-4 text-white w-44 shadow-lg h-24 flex flex-col justify-center space-y-3">
      <div>
        <div className="flex justify-between items-center text-[10px] font-bold mb-1.5 opacity-90 drop-shadow tracking-wider">
          <span className="uppercase">RAM Used</span>
          <span className="font-mono bg-white/20 px-1.5 py-0.5 rounded-md">{stats.ramText}</span>
        </div>
        <div className="w-full bg-white/20 rounded-full h-1 overflow-hidden drop-shadow-sm">
          <div className={`h-full rounded-full transition-all duration-[1500ms] ease-out ${getColor(stats.memPercent)}`} style={{ width: `${stats.memPercent}%` }} />
        </div>
      </div>
      <div>
        <div className="flex justify-between items-center text-[10px] font-bold mb-1.5 opacity-90 drop-shadow tracking-wider">
          <span className="uppercase">CPU Core</span>
          <span className="font-mono bg-white/20 px-1.5 py-0.5 rounded-md">{stats.cpuPercent}%</span>
        </div>
        <div className="w-full bg-white/20 rounded-full h-1 overflow-hidden drop-shadow-sm">
          <div className={`h-full rounded-full transition-all duration-[1500ms] ease-out ${getColor(stats.cpuPercent)}`} style={{ width: `${stats.cpuPercent}%` }} />
        </div>
      </div>
    </div>
  );
};

export default StatsWidget;
