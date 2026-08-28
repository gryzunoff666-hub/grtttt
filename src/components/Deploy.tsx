import Reveal from "./Reveal";
import { Highlight } from "../lib/highlight";
import { CopyButton } from "./CodeBlock";

type Step = { title: string; desc: string; commands: string };

const STEPS: Step[] = [
  {
    title: "Подготовка Ubuntu 24.04",
    desc: "Python 3.12 уже есть в системе из коробки — достаточно пакета venv.",
    commands: "sudo apt update && sudo apt install -y python3 python3-venv",
  },
  {
    title: "Проект и виртуальное окружение",
    desc: "Работаем из /opt/whale-monitor, изолированно от системного Python.",
    commands:
      "sudo mkdir -p /opt/whale-monitor && sudo chown $USER:$USER /opt/whale-monitor\ncd /opt/whale-monitor\n# переложите сюда monitor.py, requirements.txt, .env и whale-monitor.service\npython3 -m venv .venv",
  },
  {
    title: "Зависимости",
    desc: "Всего два пакета: requests для HTTP и python-dotenv для .env.",
    commands: ".venv/bin/pip install -r requirements.txt",
  },
  {
    title: "Переменные окружения",
    desc: "Секреты живут только в .env — в коде их нет, читаются через os.getenv.",
    commands:
      "nano .env\n# TRONSCAN_API_KEY=<ключ tronscan>\n# TELEGRAM_BOT_TOKEN=123456789:AA...\n# CHANNEL_ID=@my_whale_channel",
  },
  {
    title: "Автозапуск через systemd",
    desc: "Сервис стартует вместе с сервером и перезапускается при падении.",
    commands:
      "sudo cp whale-monitor.service /etc/systemd/system/\nsudo systemctl daemon-reload\nsudo systemctl enable --now whale-monitor",
  },
  {
    title: "Проверка и логи",
    desc: "Журнал дублируется: stdout ловит journalctl, файл monitor.log — рядом со скриптом.",
    commands:
      "systemctl status whale-monitor\njournalctl -u whale-monitor -f\ntail -f /opt/whale-monitor/monitor.log",
  },
];

export default function Deploy() {
  return (
    <div className="deploy-list">
      {STEPS.map((step, i) => (
        <Reveal key={step.title} delay={i * 60}>
          <div className="deploy-card">
            <div className="deploy-top">
              <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="deploy-title">{step.title}</h3>
                <p className="deploy-desc">{step.desc}</p>
              </div>
            </div>
            <div className="cmd-block">
              <div className="cmd-head">
                <span className="cmd-label">$ bash</span>
                <CopyButton text={step.commands} compact />
              </div>
              <div className="cmd-body">
                <Highlight code={step.commands} lang="bash" />
              </div>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
