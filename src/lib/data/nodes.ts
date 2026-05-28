export type NodeCategory = 'functional' | 'input' | 'knowledge';

export interface NodeDefinition {
  id: string;
  type: NodeCategory;
  label: string;
  description: string;
  icon: string;
  subcategory?: string;
  inputs?: string[];
  outputs?: string[];
  premium?: boolean;
}

export const functionalNodes: NodeDefinition[] = [
  {
    id: 'fn-auditor',
    type: 'functional',
    label: 'ИИ-аудитор комплекта РКМ',
    description: 'Проверяет комплект РКМ на полноту, ошибки, расхождения и риски замечаний',
    icon: '🔍',
    inputs: ['Комплект РКМ', 'База знаний'],
    outputs: ['Список замечаний', 'Риск-отчёт'],
  },
  {
    id: 'fn-conclusion',
    type: 'functional',
    label: 'Формирование проекта заключения ВП',
    description: 'Формирует черновик заключения военного представительства по результатам проверки',
    icon: '📋',
    inputs: ['Результаты аудита'],
    outputs: ['Проект заключения ВП'],
  },
  {
    id: 'fn-coop',
    type: 'functional',
    label: 'Проверка РКМ участников кооперации',
    description: 'Анализирует РКМ, полученные от участников кооперации',
    icon: '🔗',
    inputs: ['РКМ участников'],
    outputs: ['Отчёт по кооперации'],
  },
  {
    id: 'fn-note',
    type: 'functional',
    label: 'Подготовка пояснительной записки',
    description: 'Генерирует пояснительную записку на базе комплекта документов и результатов анализа',
    icon: '📝',
    inputs: ['Документы', 'Расчёт себестоимости'],
    outputs: ['Пояснительная записка'],
  },
  {
    id: 'fn-contract',
    type: 'functional',
    label: 'Анализ проектов госконтрактов',
    description: 'Проверяет проект госконтракта на риски, обязательства, структуру цены и соответствие требованиям',
    icon: '⚖️',
    inputs: ['Проект контракта'],
    outputs: ['Анализ рисков контракта'],
  },
  {
    id: 'fn-cost',
    type: 'functional',
    label: 'Формирование себестоимости продукции',
    description: 'Помогает собрать комплект РКМ и рассчитать себестоимость по нормативным правилам',
    icon: '💰',
    inputs: ['Данные калькуляции', 'Нормативная база'],
    outputs: ['Расчёт себестоимости'],
  },
  {
    id: 'fn-lna',
    type: 'functional',
    label: 'Проверка ЛНА под нормативные требования',
    description: 'Анализирует внутренние документы предприятия на соответствие нормативным требованиям',
    icon: '🏛️',
    inputs: ['Локальные НА'],
    outputs: ['Отчёт по ЛНА'],
    premium: true,
  },
];

export const inputNodes: NodeDefinition[] = [
  { id: 'in-rkm-full', type: 'input', label: 'Комплект РКМ', description: 'Полный комплект расчётно-калькуляционных материалов', icon: '📁', subcategory: 'Документы РКМ', outputs: ['Комплект РКМ'] },
  { id: 'in-pz', type: 'input', label: 'Пояснительная записка', description: 'Пояснительная записка к комплекту', icon: '📄', subcategory: 'Документы РКМ', outputs: ['Пояснительная записка'] },
  { id: 'in-rkm', type: 'input', label: 'Расчётно-калькуляционные материалы', description: 'Форматированные РКМ для анализа', icon: '📊', subcategory: 'Документы РКМ', outputs: ['РКМ'] },
  { id: 'in-kp', type: 'input', label: 'Коммерческие предложения', description: 'КП от поставщиков и подрядчиков', icon: '📨', subcategory: 'Документы РКМ', outputs: ['КП'] },
  { id: 'in-excel', type: 'input', label: 'Excel-файл с калькуляцией', description: 'Таблица с расчётами затрат и себестоимости', icon: '📈', subcategory: 'Таблицы и расчёты', outputs: ['Данные калькуляции'] },
  { id: 'in-cost-form', type: 'input', label: 'Форма себестоимости', description: 'Заполненная форма структуры себестоимости', icon: '🗂️', subcategory: 'Таблицы и расчёты', outputs: ['Форма себестоимости'] },
  { id: 'in-expenses', type: 'input', label: 'Расшифровка затрат', description: 'Детализация статей затрат', icon: '🔢', subcategory: 'Таблицы и расчёты', outputs: ['Расшифровка'] },
  { id: 'in-contract', type: 'input', label: 'Проект государственного контракта', description: 'Черновик ГК для анализа', icon: '📜', subcategory: 'Контракты и НПА', outputs: ['Проект контракта'] },
  { id: 'in-lna', type: 'input', label: 'Локальный нормативный акт', description: 'ЛНА предприятия', icon: '🏢', subcategory: 'Контракты и НПА', outputs: ['Локальный НА'] },
  { id: 'in-order', type: 'input', label: 'Приказ предприятия', description: 'Внутренний приказ или распоряжение', icon: '📋', subcategory: 'Контракты и НПА', outputs: ['Приказ'] },
];

export const knowledgeNodes: NodeDefinition[] = [
  { id: 'kn-orders', type: 'knowledge', label: 'Приказы / методики расчёта', description: 'Нормативные документы с методиками расчёта затрат', icon: '📚', subcategory: 'Нормативная база', outputs: ['Нормативная база'] },
  { id: 'kn-forms', type: 'knowledge', label: 'Перечень обязательных форм', description: 'Список форм и приложений к РКМ', icon: '📋', subcategory: 'Нормативная база', outputs: ['Перечень форм'] },
  { id: 'kn-ranges', type: 'knowledge', label: 'Допустимые диапазоны значений', description: 'Коэффициенты и допустимые значения показателей', icon: '📊', subcategory: 'Нормативная база', outputs: ['Коэффициенты'] },
  { id: 'kn-links', type: 'knowledge', label: 'Взаимосвязи между формами', description: 'Структурные связи между документами РКМ', icon: '🔗', subcategory: 'Структурные правила', outputs: ['Структурные правила'] },
  { id: 'kn-formulas', type: 'knowledge', label: 'Арифметические формулы', description: 'Контрольные соотношения и формулы расчёта', icon: '➕', subcategory: 'Структурные правила', outputs: ['Формулы расчёта'] },
  { id: 'kn-remarks', type: 'knowledge', label: 'Типовые замечания прошлых проверок', description: 'База замечаний из архива проверок ВП', icon: '⚠️', subcategory: 'Исторические данные', outputs: ['Архив замечаний'] },
  { id: 'kn-archive', type: 'knowledge', label: 'Архив заключений ВП', description: 'Исторические заключения военного представительства', icon: '🗄️', subcategory: 'Исторические данные', outputs: ['Архив ВП'] },
  { id: 'kn-history', type: 'knowledge', label: 'История исправлений РКМ', description: 'Прецеденты и паттерны исправлений', icon: '📅', subcategory: 'Исторические данные', outputs: ['История исправлений'] },
];

export const allNodeDefs = [...functionalNodes, ...inputNodes, ...knowledgeNodes];

// Maps each functional node id → input/knowledge node ids that feed into it
export const fnLinkedInputs: Record<string, string[]> = {
  'fn-auditor':    ['in-rkm-full', 'kn-orders'],
  'fn-conclusion': ['in-rkm-full', 'kn-remarks'],
  'fn-coop':       ['in-rkm'],
  'fn-note':       ['in-rkm-full', 'in-excel'],
  'fn-contract':   ['in-contract'],
  'fn-cost':       ['in-excel', 'kn-orders'],
  'fn-lna':        ['in-lna'],
};
