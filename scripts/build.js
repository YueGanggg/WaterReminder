const { spawnSync } = require('child_process');

// 强制设置国内镜像源环境变量
process.env.ELECTRON_MIRROR = "https://npmmirror.com/mirrors/electron/";
process.env.ELECTRON_BUILDER_BINARIES_MIRROR = "https://npmmirror.com/mirrors/electron-builder-binaries/";

console.log('Starting electron-builder with mirrors:');
console.log('ELECTRON_MIRROR:', process.env.ELECTRON_MIRROR);
console.log('ELECTRON_BUILDER_BINARIES_MIRROR:', process.env.ELECTRON_BUILDER_BINARIES_MIRROR);

// 执行 electron-builder
const result = spawnSync('npx', ['electron-builder', '--win', '--config'], {
  stdio: 'inherit',
  shell: true,
  env: process.env
});

if (result.error) {
  console.error('Failed to start builder:', result.error);
  process.exit(1);
}

process.exit(result.status);
