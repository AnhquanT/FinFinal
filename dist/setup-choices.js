import {gradeQuestion,rng,shuffle} from './engine.js';
import {setupValue} from './question-coaching.js?v=2-terms';

const CHOICE_COUNT = 5;
const numericToken = /(?<![\p{L}\p{N}.,])(?:[-−])?(?:\$)?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?%?(?![\p{L}\p{N}]|\.\d|,\d)/gu;

function choiceKey(value) {
 return String(value).replace(/[,$\s]/g, '').replace(/−/g, '-').replace(/^\+/, '').toUpperCase();
}

function arithmetic(value) {
 return /[\d%)]\s*[+*/-]\s*[\d(]/.test(value);
}

function numericChoices(question) {
 const stem = String(question.stem).split(/\n\s*\nSetup only\b/i)[0];
 const amounts = [...stem.matchAll(numericToken)].map(match => match[0]);
 const given = amounts.map(amount => {
  if (!amount.includes('$')) return amount.replace('−', '-');
  const negative = /^[-−]/.test(amount);
  const dollars = Number(amount.replace(/[^0-9.]/g, ''));
  return (negative ? '-' : '') + '$' + dollars.toLocaleString('en-US', {maximumFractionDigits: 6});
 });
 const oppositeCashFlows = given.filter(value => value.startsWith('$') && value !== '$0').map(value => '-' + value);
 const statementAmounts = question.data
  ? [question.data, question.data.prior].filter(Boolean).flatMap(statement => Object.values(statement)
   .filter(Number.isFinite).map(amount => amount === question.data.tax ? amount * 100 + '%' : String(amount)))
  : [];
 const inputs = question.fields.filter(field => field.kind !== 'blank').map(setupValue)
  .filter(value => /^-?\$?\d[\d,.]*%?$/.test(value));
 return [...given, ...oppositeCashFlows, ...statementAmounts, ...inputs];
}

function excelAlternatives(field, answer) {
 const row = answer.match(/B(\d+)\s*:\s*B(\d+)/i);
 if (!row) return [];
 const first = Number(row[1]), last = Number(row[2]);
 if (field.function === 'IRR') return [
  '=IRR(B' + (first + 1) + ':B' + last + ')',
  '=IRR(B' + first + ':B' + (last - 1) + ')',
  '=IRR(B' + (first + 2) + ':B' + last + ')',
  '=IRR(B' + (first + 1) + ':B' + (last - 1) + ')'
 ];
 if (field.function !== 'NPV') return [];
 const rate = answer.match(/^=NPV\(([^,]+),/i)?.[1];
 if (!rate) return [];
 const npv = '=NPV(' + rate + ',';
 const future = npv + 'B' + first + ':B' + last + ')';
 return [
  future, future + '-B2', npv + 'B2:B' + last + ')',
  npv + 'B' + first + ':B' + (last - 1) + ')+B2',
  npv + 'B' + (first + 1) + ':B' + last + ')+B2'
 ];
}

function waccAlternatives(answer) {
 const parts = answer.match(/^(.*?)(\*\(1-[\d.]+%?\))(\+\(.*)$/);
 if (!parts) return [];
 const [, debt, tax, equity] = parts;
 const weights = answer.match(/^\(([\d.]+)\/\(([\d.+]+)\)\)/);
 return [
  debt + equity,
  debt + equity + tax,
  debt + tax + equity + tax,
  ...(weights ? [answer.replaceAll('/(' + weights[2] + ')', '/(' + weights[2].split('+').slice(1).join('+') + ')')] : [])
 ];
}

function expressionAlternatives(answer, numbers, question, field) {
 if (question.type === 'wacc') return waccAlternatives(answer);
 const operator = /(?<=[\d%)])[+*/-](?=[\d(])/.exec(answer);
 const alternateOperators = operator ? ['*', '/', '+', '-'].filter(mark => mark !== operator[0])
  .map(mark => answer.slice(0, operator.index) + mark + answer.slice(operator.index + 1)) : [];
 if (question.type === 'table' || question.type === 'project') return alternateOperators;
 const firstNumber = answer.match(/\d+(?:\.\d+)?%?/);
 if (!firstNumber) return alternateOperators;
 const substitute = numbers.map(value => value.replace(/[$,]/g, '')).filter(value =>
  !value.startsWith('-') && value.endsWith('%') === firstNumber[0].endsWith('%')
 ).slice(0, 8).map(value => answer.slice(0, firstNumber.index) + value + answer.slice(firstNumber.index + firstNumber[0].length));
 const otherSetups = question.fields.filter(other => other.id !== field.id).map(setupValue).filter(arithmetic);
 return [...substitute, ...otherSetups, ...alternateOperators];
}

export function setupChoiceOptions(question, field, numbers = numericChoices(question)) {
 const random = rng(question.stem + '|' + field.id);
 const answer = field.kind === 'blank' ? '' : setupValue(field);
 const shuffledNumbers = shuffle(random, numbers);
 const rate = shuffledNumbers.find(value => value.endsWith('%'));
 const cash = shuffledNumbers.find(value => value.includes('$'));
 const nearby = [...new Set([rate, cash, ...shuffledNumbers].filter(Boolean))];
 const bank = [];
 if (question.type === 'table' && field.kind !== 'blank') bank.push('');
 if (field.kind === 'type') {
  bank.push('0','1');
 } else if (field.kind === 'formula') {
  bank.push(...shuffle(random, excelAlternatives(field, answer)));
 } else if (arithmetic(answer)) {
  const alternatives = shuffle(random, expressionAlternatives(answer, nearby, question, field));
  if (question.type === 'table' || question.type === 'project') {
   // Mix a common operation error with values copied from the question.
   bank.push(...alternatives.slice(0, 1), ...nearby, ...alternatives.slice(1));
  } else {
   bank.push(...alternatives, ...nearby);
  }
 } else {
  bank.push(...nearby);
 }
 const values = [answer];
 const seen = new Set([choiceKey(answer)]);
 const singleInput = {type:'setup',fields:[field],points:1,allowSignFlip:question.allowSignFlip};
 for (const candidate of bank) {
  const key = choiceKey(candidate);
  if (seen.has(key) || gradeQuestion(singleInput, {[field.id]:candidate}).fields[0].correct) continue;
  seen.add(key);
  values.push(candidate);
  if (values.length === CHOICE_COUNT) break;
 }
 return shuffle(random, values).map(value => ({
  value,
  label: value === '' ? 'Leave blank' : field.kind === 'type' && /^[01]$/.test(value)
   ? value + (value === '0' ? ' (end of period)' : ' (beginning of period)')
   : value.replace(/(?<=[\d%)])[+*/-](?=[\d(])/g, op => ' ' + (op === '*' ? '×' : op) + ' ')
 }));
}

export function setupChoiceLists(question) {
 const numbers = numericChoices(question);
 return new Map(question.fields.map(field => [field.id, setupChoiceOptions(question, field, numbers)]));
}
