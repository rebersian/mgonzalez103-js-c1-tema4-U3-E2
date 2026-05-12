import * as yup from 'yup';

yup.setLocale({
  mixed: {
    required: 'El campo es obligatorio',
  },

  string: {
    email: 'El formato del correo no es válido',
    min: ({ min }) => `Debe tener al menos ${min} caracteres`,
    max: ({ max }) => `No puede tener más de ${max} caracteres`,
  },

  number: {
    positive: 'Debe ser un número mayor que 0',
    integer: 'Debe ser un número entero',
    min: ({ min }) => `Debe ser mayor o igual a ${min}`,
  },

  array: {
    min: ({ min }) => `Debe haber al menos ${min} elemento(s)`,
  },
});
