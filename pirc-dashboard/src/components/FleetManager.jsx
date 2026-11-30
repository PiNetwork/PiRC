import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

function FleetManager({ robots = [] }) {
  const [fleet, setFleet] = useState(
    robots.map((id) => ({
      id,
      status: 'online',
      battery: 90,
      position: [0, 0],
    }))
  );
  const [stats, setStats] = useState({ fps: 60, latency: 18, cpu: 28, memory: 1.9 });

  useEffect(() => {
    fetch('/api/robots')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setFleet(data);
        }
      })
      .catch(() => {});

    fetch('/api/stats')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setStats(data);
      })
      .catch(() => {});

    const socket = io();
    socket.on('telemetry', (payload) => {
      if (payload && Array.isArray(payload.robots)) {
        setFleet((prev) =>
          prev.map((bot) => {
            const updated = payload.robots.find((r) => r.id === bot.id);
            return updated
              ? { ...bot, position: [updated.pose[0], updated.pose[1]] }
              : bot;
          })
        );
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <div className="flex flex-wrap justify-between items-center mb-4 gap-2">
        <h2 className="text-xl font-bold">Fleet Management</h2>
        <div className="flex space-x-4 text-sm text-gray-300">
          <span>FPS: {stats.fps}</span>
          <span>Latency: {stats.latency}ms</span>
          <span>CPU: {stats.cpu}%</span>
          <span>Mem: {stats.memory}GB</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fleet.map((robot) => (
          <div
            key={robot.id}
            className="bg-gray-700/70 rounded-lg p-4 flex items-center justify-between border border-gray-600"
          >
            <div>
              <div className="font-semibold text-lg uppercase">{robot.id}</div>
              <div className="text-sm text-gray-300">
                Pose: ({robot.position?.[0]?.toFixed(2) ?? '0.00'},{' '}
                {robot.position?.[1]?.toFixed(2) ?? '0.00'})
              </div>
            </div>
            <div className="text-right">
              <span className="inline-block px-2 py-1 text-xs rounded bg-green-600 text-white mb-1">
                {robot.status || 'online'}
              </span>
              <div className="text-sm text-gray-300">Battery: {robot.battery ?? 90}%</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default FleetManager;
