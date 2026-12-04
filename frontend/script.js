
:root {
  --bg: #050d18;
  --panel: #091827;
  --cyan: #00eaff;
  --blue: #168dff;
  --green: #42ff9b;
  --text: #d8f7ff;
  --muted: #7293a8;
  --line: rgba(0, 234, 255, 0.22);
}

* {
  box-sizing: border-box;
}

html, body {
  width: 100%;
  min-height: 100%;
  margin: 0;
}

body {
  background:
    radial-gradient(ellipse at 50% 25%, #0b2940 0%, transparent 48%),
    linear-gradient(160deg, #071321, #020711 75%);
  color: var(--text);
  font-family: "Courier New", monospace;
  overflow-x: hidden;
}

button, input {
  font: inherit;
}

button {
  cursor: pointer;
}

.app {
  width: 100%;
  max-width: 480px;
  min-height: 100vh;
  margin: 0 auto;
  padding: 18px 15px 14px;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 17px;
  border-bottom: 1px solid var(--line);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.monogram {
  width: 43px;
  height: 43px;
  flex: 0 0 43px;
  display: grid;
  place-items: center;
  border: 1px solid var(--cyan);
  border-radius: 10px;
  color: var(--cyan);
  font-size: 26px;
  font-weight: bold;
  text-shadow: 0 0 12px var(--cyan);
  box-shadow: 0 0 15px rgba(0, 234, 255, .18),
              inset 0 0 12px rgba(0, 234, 255, .12);
}

.brand h1 {
  margin: 0 0 4px;
  color: #e9fbff;
  font-size: 21px;
  letter-spacing: 2px;
  white-space: nowrap;
  text-shadow: 0 0 12px rgba(0, 234, 255, .45);
}

.brand p {
  margin: 0;
  color: var(--muted);
  font-size: 8px;
  letter-spacing: .5px;
  line-height: 1.5;
}

.online-status {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--green);
  font-size: 9px;
  line-height: 1.5;
  white-space: nowrap;
  letter-spacing: .5px;
}

.green-dot, .cyan-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: 0 0 7px;
}

.green-dot {
  background: var(--green);
  box-shadow: 0 0 9px var(--green);
}

.cyan-dot {
  background: var(--cyan);
  box-shadow: 0 0 9px var(--cyan);
}

.section-label {
  display: flex;
  justify-content: space-between;
  margin-top: 19px;
  color: var(--cyan);
  font-size: 10px;
  letter-spacing: 1.5px;
}

.section-label span:last-child {
  color: var(--muted);
}

.core-section {
  text-align: center;
  padding: 22px 0 18px;
}

.core-ring {
  width: 174px;
  height: 174px;
  margin: 0 auto 12px;
  position: relative;
  display: grid;
  place-items: center;
  filter: drop-shadow(0 0 13px rgba(0, 234, 255, .24));
}

.ring {
  position: absolute;
  border-radius: 50%;
  border: 1px solid var(--cyan);
}

.ring-one {
  inset: 0;
  border-width: 2px;
  border-color: rgba(0, 234, 255, .8);
  box-shadow: 0 0 14px rgba(0, 234, 255, .18);
}

.ring-two {
  inset: 10px;
  border-style: dashed;
  border-color: rgba(0, 234, 255, .75);
  animation: rotate 18s linear infinite;
}

.ring-three {
  inset: 22px;
  border-width: 3px;
  border-left-color: transparent;
  border-right-color: transparent;
  animation: rotate 9s linear infinite reverse;
}

.ring-four {
  inset: 34px;
  border-style: dotted;
  border-color: rgba(22, 141, 255, .9);
  animation: rotate 12s linear infinite;
}

.core-center {
  width: 78px;
  height: 78px;
  border: 1px solid var(--cyan);
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: radial-gradient(circle, #16455d, #061523 72%);
  box-shadow: 0 0 22px rgba(0, 234, 255, .45),
              inset 0 0 16px rgba(0, 234, 255, .2);
}

.core-j {
  color: #e5fcff;
  font-size: 43px;
  font-weight: bold;
  text-shadow: 0 0 16px var(--cyan);
}

.core-name {
  color: var(--cyan);
  font-size: 15px;
  letter-spacing: 4px;
  text-shadow: 0 0 10px rgba(0, 234, 255, .55);
}

.core-subtitle {
  margin-top: 5px;
  color: var(--muted);
  font-size: 9px;
  letter-spacing: 2px;
}

.command-status {
  margin-top: 13px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  color: var(--green);
  font-size: 9px;
  letter-spacing: 1px;
}

.telemetry {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: 12px 0;
  margin-bottom: 17px;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  background: rgba(6, 25, 41, .5);
}

.telemetry-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.telemetry-item + .telemetry-item {
  border-left: 1px solid var(--line);
}

.telemetry-item span {
  color: var(--muted);
  font-size: 9px;
  letter-spacing: 1px;
}

.telemetry-item strong {
  color: var(--cyan);
  font-size: 10px;
  letter-spacing: 1px;
}

.channel {
  border: 1px solid rgba(0, 234, 255, .45);
  border-radius: 10px;
  background: linear-gradient(145deg, rgba(9, 30, 48, .96),
                                     rgba(4, 14, 26, .96));
  box-shadow: 0 0 18px rgba(0, 150, 255, .09),
              inset 0 0 18px rgba(0, 234, 255, .035);
  overflow: hidden;
}

.channel-header {
  min-height: 43px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 12px;
  border-bottom: 1px solid var(--line);
  color: var(--cyan);
  font-size: 9px;
  letter-spacing: .7px;
}

.channel-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.channel-id {
  color: var(--muted);
  white-space: nowrap;
}

.message-log {
  height: 190px;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  scrollbar-width: thin;
  scrollbar-color: #14637c transparent;
}

.message {
  max-width: 90%;
  padding: 10px 11px;
  font-family: Arial, sans-serif;
  font-size: 13px;
  line-height: 1.5;
  overflow-wrap: anywhere;
  border-radius: 5px 10px 10px 5px;
}

.assistant-message {
  align-self: flex-start;
  background: rgba(0, 180, 210, .09);
  border-left: 2px solid var(--cyan);
  color: #d9f8ff;
}

.user-message {
  align-self: flex-end;
  background: rgba(22, 141, 255, .15);
  border-right: 2px solid var(--blue);
  color: #e5f2ff;
  border-radius: 10px 5px 5px 10px;
}

.message-tag {
  display: block;
  margin-bottom: 4px;
  color: var(--cyan);
  font-family: "Courier New", monospace;
  font-size: 9px;
  letter-spacing: 1px;
}

.user-message .message-tag {
  color: #63b5ff;
  text-align: right;
}

.command-form {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 10px;
  border-top: 1px solid var(--line);
}

.command-form input {
  width: 0;
  min-width: 0;
  flex: 1;
  height: 42px;
  padding: 0 11px;
  border: 1px solid rgba(0, 234, 255, .25);
  border-radius: 6px;
  outline: none;
  background: #030d18;
  color: white;
  font-size: 12px;
}

.command-form input:focus {
  border-color: var(--cyan);
  box-shadow: 0 0 10px rgba(0, 234, 255, .15);
}

.command-form input::placeholder {
  color: #678397;
}

.mic-button, .send-button {
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  border-radius: 7px;
  color: var(--cyan);
  background: #071b2c;
  border: 1px solid rgba(0, 234, 255, .4);
  font-size: 19px;
}

.send-button {
  color: #00131b;
  background: var(--cyan);
  border-color: var(--cyan);
  box-shadow: 0 0 13px rgba(0, 234, 255, .25);
}

.mic-button:active, .send-button:active,
.voice-toggle:active {
  transform: scale(.95);
}

.mic-button.listening {
  color: white;
  background: #a21b38;
  border-color: #ff4267;
  animation: micPulse 1s infinite;
}

.channel-footer {
  min-height: 43px;
  padding: 0 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-top: 1px solid var(--line);
}

.voice-ready {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--green);
  font-size: 8px;
  letter-spacing: .5px;
}

.voice-toggle {
  padding: 7px 10px;
  border: 1px solid rgba(0, 234, 255, .45);
  border-radius: 5px;
  background: rgba(0, 234, 255, .09);
  color: var(--cyan);
  font-size: 9px;
  letter-spacing: .8px;
}

.voice-toggle.muted {
  border-color: rgba(255, 255, 255, .2);
  background: rgba(255, 255, 255, .04);
  color: #8297a5;
}

.bottom-footer {
  margin-top: auto;
  padding-top: 18px;
  display: flex;
  justify-content: space-between;
  gap: 8px;
  color: #678397;
  font-size: 8px;
  letter-spacing: .5px;
}

.core-ring.pulse .ring-one {
  animation: corePulse .8s ease-out;
}

.core-ring.pulse .core-center {
  box-shadow: 0 0 35px var(--cyan),
              inset 0 0 20px rgba(0, 234, 255, .35);
}

@keyframes rotate {
  to { transform: rotate(360deg); }
}

@keyframes corePulse {
  50% { transform: scale(1.07); opacity: .65; }
}

@keyframes micPulse {
  50% { box-shadow: 0 0 15px #ff4267; }
}

@media (min-width: 481px) {
  body {
    padding: 20px 0;
  }

  .app {
    min-height: calc(100vh - 40px);
    border: 1px solid rgba(0, 234, 255, .18);
    border-radius: 14px;
    box-shadow: 0 0 35px rgba(0, 150, 255, .1);
  }
}

@media (max-width: 350px) {
  .brand h1 { font-size: 18px; }
  .brand p { font-size: 7px; }
  .online-status { font-size: 8px; }
  .channel-header { font-size: 8px; }
  .message-log { height: 170px; }
}
