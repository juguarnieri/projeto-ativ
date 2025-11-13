'use client';
import { useEffect, useState } from 'react';
import { Table, Button, Form, Input, InputNumber, Modal } from 'antd';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function Lanches() {
  const router = useRouter();
  const [lanches, setLanches] = useState([]);
  const [editandoId, setEditandoId] = useState(null);
  const [filtroNome, setFiltroNome] = useState('');
  const [form] = Form.useForm();
  const [modal, contextHolder] = Modal.useModal();

  const carregarLanches = async () => {
    const { data } = await axios.get('/api/lanche');
    setLanches(data);
  };

  useEffect(() => {
    if (!sessionStorage.getItem('usuario')) return router.replace('/');
    carregarLanches();
  }, [router]);

  const editar = (lanche) => {
    setEditandoId(lanche.id);
    form.setFieldsValue(lanche);
  };

  const salvarLanche = async (values) => {
    editandoId
      ? await axios.put(`/api/lanche/${editandoId}`, values)
      : await axios.post('/api/lanche', values);
    form.resetFields();
    setEditandoId(null);
    carregarLanches();
  };

  const removerLanche = (id) => {
    modal.confirm({
      title: 'Confirmar exclusão?',
      content: 'Esta ação não pode ser desfeita.',
      okText: 'Sim',
      cancelText: 'Não',
      onOk: async () => {
        await axios.delete(`/api/lanche/${id}`);
        carregarLanches();
      },
    });
  };

  const colunas = [
    { title: 'Nome', dataIndex: 'nome', key: 'nome' },
    { title: 'Estoque Mínimo', dataIndex: 'estoque_minimo', key: 'estoque_minimo' },
    {
      title: 'Ações',
      key: 'acoes',
      render: (_, l) => (
        <>
          <Button onClick={() => editar(l)}>Editar</Button>
          <Button danger onClick={() => removerLanche(l.id)}>
            Apagar
          </Button>
        </>
      ),
    },
  ];

  const lanchesFiltrados = lanches.filter((l) =>
    l.nome.toLowerCase().includes(filtroNome.toLowerCase()),
  );

  return (
    <div>
      {contextHolder}
      <Button onClick={() => router.replace('/home')}>Voltar Home</Button>
      <h1>Lanches</h1>
      <Form form={form} layout="inline" onFinish={salvarLanche}>
        <Form.Item name="nome" rules={[{ required: true }]}>
          <Input placeholder="Nome" />
        </Form.Item>
        <Form.Item name="estoque_minimo" rules={[{ required: true }]}>
          <InputNumber placeholder="Estoque Mínimo" min={0} style={{ width: 150 }} />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit">
            {editandoId ? 'Salvar' : 'Adicionar'}
          </Button>
        </Form.Item>
      </Form>
      <Input
        placeholder="Buscar lanche"
        value={filtroNome}
        onChange={(e) => setFiltroNome(e.target.value)}
        allowClear
      />
      <Table columns={colunas} dataSource={lanchesFiltrados} rowKey="id" />
    </div>
  );
}