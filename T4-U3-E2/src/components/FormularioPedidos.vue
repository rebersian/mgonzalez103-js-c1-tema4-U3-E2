<template>
  <form class="card container" @submit="submitForm">
    <h1>Formulario de pedidos</h1>

    <!-- CLIENTE -->
    <section class="section">
      <h2>Información del Cliente</h2>

      <div class="field-group">
        <label>Nombre del Cliente</label>

        <input
          type="text"
          v-model="customerName"
          v-bind="customerNameAttrs"
          placeholder="Nombre completo"
          :class="{ invalid: meta.touched && errors['customer.name'] }"
        />

        <p v-if="meta.touched && errors['customer.name']" class="error">
          {{ errors['customer.name'] }}
        </p>
      </div>

      <div class="field-group">
        <label>Correo de Contacto</label>

        <input
          type="email"
          v-model="customerEmail"
          v-bind="customerEmailAttrs"
          placeholder="correo@ejemplo.com"
          :class="{ invalid: meta.touched && errors['customer.email'] }"
        />

        <p v-if="meta.touched && errors['customer.email']" class="error">
          {{ errors['customer.email'] }}
        </p>
      </div>

      <div class="field-group">
        <label>Método de Pago</label>

        <select
          v-model="paymentMethod"
          v-bind="paymentMethodAttrs"
          :class="{ invalid: meta.touched && errors['customer.paymentMethod'] }"
        >
          <option value="">Seleccione forma de pago</option>
          <option value="paypal">PayPal</option>
          <option value="card">Tarjeta</option>
          <option value="transfer">Transferencia</option>
        </select>

        <p v-if="meta.touched && errors['customer.paymentMethod']" class="error">
          {{ errors['customer.paymentMethod'] }}
        </p>
      </div>
    </section>

    <!-- PRODUCTOS -->
    <section class="section">
      <h2>Líneas de Productos</h2>

      <div v-for="(product, index) in values.products" :key="index" class="product-box">
        <h3>Producto {{ index + 1 }}</h3>

        <!-- NOMBRE -->
        <div class="field-group">
          <label>Nombre del Producto</label>

          <input
            type="text"
            :value="values.products[index].name"
            @input="setFieldValue(`products[${index}].name`, $event.target.value)"
            placeholder="Nombre del producto"
            :class="{ invalid: meta.touched && errors[`products[${index}].name`] }"
          />

          <p v-if="meta.touched && errors[`products[${index}].name`]" class="error">
            {{ errors[`products[${index}].name`] }}
          </p>
        </div>

        <!-- CANTIDAD -->
        <div class="field-group">
          <label>Cantidad</label>

          <input
            type="number"
            min="1"
            :value="values.products[index].quantity"
            @input="setFieldValue(`products[${index}].quantity`, Number($event.target.value))"
            :class="{ invalid: meta.touched && errors[`products[${index}].quantity`] }"
          />

          <p v-if="meta.touched && errors[`products[${index}].quantity`]" class="error">
            {{ errors[`products[${index}].quantity`] }}
          </p>
        </div>

        <!-- PRECIO -->
        <div class="field-group">
          <label>Precio (€)</label>

          <input
            type="number"
            step="0.01"
            min="1"
            :value="values.products[index].price"
            @input="setFieldValue(`products[${index}].price`, Number($event.target.value))"
            :class="{ invalid: meta.touched && errors[`products[${index}].price`] }"
          />

          <p v-if="meta.touched && errors[`products[${index}].price`]" class="error">
            {{ errors[`products[${index}].price`] }}
          </p>
        </div>

        <div class="subtotal">Subtotal: {{ calculateSubtotal(values.products[index]) }} €</div>

        <button
          type="button"
          class="btn btn-danger"
          :disabled="values.products.length === 1"
          @click="removeProduct(index)"
        >
          Eliminar Producto
        </button>
      </div>

      <button type="button" class="btn btn-success" @click="addProduct">Añadir Producto</button>
    </section>

    <div class="total-box">
      <strong>Total Pedido: {{ calculateTotal(values.products) }} €</strong>
    </div>

    <button class="btn btn-primary" type="submit" :disabled="!meta.valid">Enviar Pedido</button>
  </form>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate';
import * as yup from 'yup';

/* TYPES */
type Product = {
  name: string;
  quantity: number;
  price: number;
};

type Customer = {
  name: string;
  email: string;
  paymentMethod: string;
};

type FormValues = {
  customer: Customer;
  products: Product[];
};

/* SCHEMA */
const schema = yup.object({
  customer: yup.object({
    name: yup.string().required().min(3).max(100),
    email: yup.string().required().email(),
    paymentMethod: yup.string().required(),
  }),

  products: yup
    .array()
    .of(
      yup.object({
        name: yup.string().required().min(3).max(100),
        quantity: yup.number().required().positive().integer(),
        price: yup.number().required().positive(),
      })
    )
    .min(1),
});

/* FACTORIES */
function newProduct(): Product {
  return { name: '', quantity: 1, price: 1 };
}

function newCustomer(): Customer {
  return { name: '', email: '', paymentMethod: '' };
}

/* FORM */
const { values, errors, meta, defineField, handleSubmit, setFieldValue } = useForm<FormValues>({
  validationSchema: schema,
  initialValues: {
    customer: newCustomer(),
    products: [newProduct()],
  },
});

/* FIELDS */
const [customerName, customerNameAttrs] = defineField('customer.name');
const [customerEmail, customerEmailAttrs] = defineField('customer.email');
const [paymentMethod, paymentMethodAttrs] = defineField('customer.paymentMethod');

/* PRODUCTS */
function addProduct() {
  setFieldValue('products', [...values.products, newProduct()]);
}

function removeProduct(index: number) {
  const updated = [...values.products];
  updated.splice(index, 1);
  setFieldValue('products', updated);
}

/* CALCULATIONS */
function calculateSubtotal(product: Product) {
  return (Number(product.quantity) * Number(product.price)).toFixed(2);
}

function calculateTotal(products: Product[]) {
  return products.reduce((acc, p) => acc + Number(p.quantity) * Number(p.price), 0).toFixed(2);
}

/* SUBMIT (ARREGLADO) */
const submitForm = handleSubmit((values) => {
  const payload = {
    customer: values.customer,
    products: values.products.map((p) => ({
      ...p,
      subtotal: p.quantity * p.price,
    })),
    total: values.products.reduce((acc, p) => acc + p.quantity * p.price, 0),
  };

  console.log('Payload enviado:', payload);
  alert('Pedido enviado correctamente');
});
</script>
