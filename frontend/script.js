
* { box-sizing: border-box; }
body {
  margin: 0;
  background: #050b12;
  color: #e8ffff;
  font-family: Arial, sans-serif;
}
.app {
  max-width: 650px;
  margin: 35px auto;
  padding: 20px;
}
h1 {
  text-align: center;
  color: #00f5e9;
  letter-spacing: 8px;
  text-shadow: 0 0 18px #00f5e9;
}
.subtitle, .status { text-align: center; }
.subtitle { letter-spacing: 3px; color: #9bb; }
.status { color: #00ff9d; }
.chat {
  height: 55vh;
  min-height: 280px;
  overflow-y: auto;
  border: 1px solid #087d83;
  border-radius: 12px;
  padding: 15px;
  margin: 25px 0;
  background: #07131d;
}
.message {
  padding: 12px;
  margin: 10px 0;
  border-radius: 10px;
  line-height: 1.5;
}
.bot { background: #102b35; }
.user {
  background: #075c60;
  text-align: right;
}
form { display: flex; gap: 8px; }
input {
  flex: 1;
  min-width: 0;
  padding: 14px;
  border: 1px solid #00bfc4;
  border-radius: 8px;
  background: #0b1822;
  color: white;
}
button {
  padding: 14px;
  border: 0;
  border-radius: 8px;
  background: #00d9d0;
  color: #001014;
  font-weight: bold;
}
