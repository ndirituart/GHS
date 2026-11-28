const format = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

const calculators = {
  bmi(values) {
    const bmi = values.get('weight') / (values.get('height') / 100) ** 2;
    return 'Your BMI is ' + format.format(bmi) + ' kg/m².';
  },
  pace(values) {
    const distance = Number(values.get('distance'));
    const minutes = Number(values.get('minutes'));
    const secondsPerKm = Math.round(minutes * 60 / distance);
    const seconds = String(secondsPerKm % 60).padStart(2, '0');
    return Math.floor(secondsPerKm / 60) + ':' + seconds + ' min/km · ' +
      format.format(distance * 60 / minutes) + ' km/h';
  },
  pulse(values) {
    return format.format(Number(values.get('beats')) * 2) + ' beats per minute';
  }
};

document.querySelectorAll('[data-calculator]').forEach((form) => {
  const output = form.querySelector('output');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    output.textContent = calculators[form.dataset.calculator](new FormData(form));
  });

  form.addEventListener('input', () => {
    output.textContent = '';
  });
});
