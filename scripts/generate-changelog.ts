import { execSync } from 'child_process';

const generateChangelog = () => {
  try {
    execSync('git cliff -t CHANGELOG.md');
    console.log('Changelog gerado com sucesso!');
  } catch (error) {
    console.error('Erro ao gerar changelog:', error);
  }
};

generateChangelog();
