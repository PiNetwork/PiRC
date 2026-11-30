import React, { useState } from 'react';
import { Joystick } from 'react-joystick-component';
import ROSLIB from 'roslib';

function Teleop({ ros }) {
  const [velocity, setVelocity] = useState({ linear: 0, angular: 0 });

  const sendVelocity = (data) => {
    const x = data?.x ?? 0;
    const y = data?.y ?? 0;
    setVelocity({ linear: Number(y.toFixed(2)), angular: Number((-x * 2).toFixed(2)) });

    if (ros) {
      const twist = new ROSLIB.Message({
        linear: { x: y * 1.0, y: 0, z: 0 },
        angular: { x: 0, y: 0, z: -x * 2.0 }
      });
      const cmdVel = new ROSLIB.Topic({
        ros: ros,
        name: '/cmd_vel',
        messageType: 'geometry_msgs/Twist'
      });
      cmdVel.publish(twist);
    }
  };

  const hasGamepad =
    typeof navigator !== 'undefined' &&
    typeof navigator.getGamepads === 'function' &&
    Array.from(navigator.getGamepads()).some(Boolean);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Joystick
          baseColor="gray"
          stickColor="orange"
          size={140}
          stickSize={70}
          move={sendVelocity}
          stop={() => sendVelocity({ x: 0, y: 0 })}
        />
        <div className="text-sm text-gray-300 font-mono space-y-1">
          <div>Linear X: {velocity.linear} m/s</div>
          <div>Angular Z: {velocity.angular} rad/s</div>
        </div>
      </div>

      {/* Gamepad support */}
      <div className="text-center p-4 bg-gray-700 rounded-lg">
        <p>🎮 Gamepad Connected: {hasGamepad ? 'Yes' : 'No'}</p>
        <button className="bg-orange-500 px-4 py-2 rounded mt-2">
          Connect Gamepad
        </button>
      </div>
    </div>
  );
}

export default Teleop;
