import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import RegisterPage from '../pages/RegisterPage';
import RecordDetailPage from '../pages/RecordDetailPage';

afterEach(() => cleanup());

function jsonResponse(payload, status = 200) {
  return { ok: status >= 200 && status < 300, status, headers: { get: () => 'application/json' }, json: async () => payload };
}

const person = {
  id: 24, documentType: 'CC', documentNumber: '0012345678', firstName: 'Ana', lastName: 'Pérez', birthDate: '1990-04-12',
  address: 'Calle 10 # 2-30', departmentCode: '11', departmentName: 'Bogotá, D.C.', municipalityCode: '11001',
  municipalityName: 'Bogotá, D.C.', maritalStatus: 'SINGLE', postalCode: null,
};
const catalogs = {
  '/api/catalogs/document-types': [{ code: 'CC', label: 'Cédula de ciudadanía' }],
  '/api/catalogs/marital-statuses': [{ code: 'SINGLE', label: 'Soltero/a' }],
  '/api/catalogs/departments': [{ code: '11', name: 'Bogotá, D.C.' }],
};

function renderRoutes(initialEntry, initialElement, extraRoutes = []) {
  return render(<MemoryRouter initialEntries={[initialEntry]}><Routes>
    <Route path="/register" element={initialElement} />
    <Route path="/records/:entityType/:id" element={<RecordDetailPage />} />
    <Route path="/records" element={<div>Lista de registros cargada</div>} />
    {extraRoutes}
  </Routes></MemoryRouter>);
}

describe('functional views', () => {
  it('loads dashboard counters from the two collection endpoints', async () => {
    fetch.mockImplementation(async (url) => jsonResponse(url === '/api/people' ? [person, { ...person, id: 25 }] : [{ id: 81 }, { id: 82 }, { id: 83 }]));
    render(<MemoryRouter><HomePage /></MemoryRouter>);
    expect(await screen.findByLabelText('2 personas registradas')).toBeInTheDocument();
    expect(screen.getByLabelText('3 solicitudes registradas')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith('/api/people', expect.any(Object));
    expect(fetch).toHaveBeenCalledWith('/api/applications', expect.any(Object));
  });

  it('shows a backend connectivity error on the dashboard', async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'));
    render(<MemoryRouter><HomePage /></MemoryRouter>);
    expect(await screen.findByText(/No fue posible conectar con el Backend/)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('creates an application for an existing person without posting or updating that person', async () => {
    const user = userEvent.setup();
    const application = { id: 81, person, monthlyIncome: 1000000, monthlyExpenses: 1200000, dependents: 1, requestedAmount: 5000000, status: 'ACTIVE', createdAt: '2026-12-26T12:00:00Z' };
    fetch.mockImplementation(async (url, options = {}) => {
      if (catalogs[url]) return jsonResponse(catalogs[url]);
      if (url === '/api/people' && (!options.method || options.method === 'GET')) return jsonResponse([person]);
      if (url === '/api/applications' && options.method === 'POST') return jsonResponse(application, 201);
      return jsonResponse({}, 200);
    });
    renderRoutes('/register?mode=application', <RegisterPage />);

    await user.click(screen.getByRole('radio', { name: /Usar persona registrada/ }));
    await user.selectOptions(await screen.findByRole('combobox', { name: /Persona/ }), '24');
    await user.type(screen.getByRole('spinbutton', { name: /Ingresos mensuales/ }), '1000000');
    await user.type(screen.getByRole('spinbutton', { name: /Egresos mensuales/ }), '1200000');
    await user.type(screen.getByRole('spinbutton', { name: /Personas a cargo/ }), '1');
    await user.type(screen.getByRole('spinbutton', { name: /Monto solicitado/ }), '5000000');
    await user.click(screen.getByRole('button', { name: 'Registrar solicitud' }));

    expect(await screen.findByText('Lista de registros cargada')).toBeInTheDocument();
    const post = fetch.mock.calls.find(([url, options]) => url === '/api/applications' && options?.method === 'POST');
    expect(JSON.parse(post[1].body)).toEqual({ personId: 24, monthlyIncome: 1000000, monthlyExpenses: 1200000, dependents: 1, requestedAmount: 5000000 });
    expect(fetch.mock.calls.filter(([url, options]) => url === '/api/people' && ['POST', 'PUT'].includes(options?.method))).toHaveLength(0);
  });

  it('creates a new person first and then submits the matching application contract', async () => {
    const user = userEvent.setup();
    const createdPerson = { ...person, id: 31, documentNumber: '87654321', firstName: 'Lucía' };
    const application = { id: 82, person: createdPerson, monthlyIncome: 0, monthlyExpenses: 200, dependents: 0, requestedAmount: 1, status: 'ACTIVE', createdAt: '2026-12-26T12:00:00Z' };
    fetch.mockImplementation(async (url, options = {}) => {
      if (catalogs[url]) return jsonResponse(catalogs[url]);
      if (url === '/api/catalogs/departments/11/municipalities') return jsonResponse([{ code: '11001', name: 'Bogotá, D.C.', departmentCode: '11' }]);
      if (url === '/api/people' && options.method === 'POST') return jsonResponse(createdPerson, 201);
      if (url === '/api/applications' && options.method === 'POST') return jsonResponse(application, 201);
      return jsonResponse([]);
    });
    renderRoutes('/register?mode=application', <RegisterPage />);

    await user.selectOptions(await screen.findByRole('combobox', { name: /Tipo de identificación/ }), 'CC');
    await user.type(screen.getByRole('textbox', { name: /Número de identificación/ }), '87654321');
    await user.type(screen.getByRole('textbox', { name: /Nombres/ }), 'Lucía');
    await user.type(screen.getByRole('textbox', { name: /Apellidos/ }), 'Gómez');
    fireEvent.change(screen.getByLabelText(/Fecha de nacimiento/), { target: { value: '1992-05-10' } });
    await user.selectOptions(screen.getByRole('combobox', { name: /Estado civil/ }), 'SINGLE');
    await user.selectOptions(screen.getByRole('combobox', { name: /Departamento/ }), '11');
    await user.selectOptions(await screen.findByRole('combobox', { name: /Municipio/ }), '11001');
    await user.type(screen.getByRole('textbox', { name: /Dirección de residencia/ }), 'Calle 20 # 5-10');
    await user.type(screen.getByRole('spinbutton', { name: /Ingresos mensuales/ }), '0');
    await user.type(screen.getByRole('spinbutton', { name: /Egresos mensuales/ }), '200');
    await user.type(screen.getByRole('spinbutton', { name: /Personas a cargo/ }), '0');
    await user.type(screen.getByRole('spinbutton', { name: /Monto solicitado/ }), '1');
    await user.click(screen.getByRole('button', { name: 'Registrar solicitud' }));

    expect(await screen.findByText('Lista de registros cargada')).toBeInTheDocument();
    const personPostIndex = fetch.mock.calls.findIndex(([url, options]) => url === '/api/people' && options?.method === 'POST');
    const applicationPostIndex = fetch.mock.calls.findIndex(([url, options]) => url === '/api/applications' && options?.method === 'POST');
    expect(personPostIndex).toBeGreaterThan(-1);
    expect(applicationPostIndex).toBeGreaterThan(personPostIndex);
    expect(JSON.parse(fetch.mock.calls[personPostIndex][1].body)).toMatchObject({
      documentType: 'CC', documentNumber: '87654321', firstName: 'Lucía', lastName: 'Gómez',
      departmentCode: '11', municipalityCode: '11001', postalCode: '',
    });
    expect(JSON.parse(fetch.mock.calls[applicationPostIndex][1].body)).toEqual({
      personId: 31, monthlyIncome: 0, monthlyExpenses: 200, dependents: 0, requestedAmount: 1,
    });
  });

  it('keeps required-field validation local before sending a person', async () => {
    const user = userEvent.setup();
    fetch.mockImplementation(async (url) => jsonResponse(catalogs[url] || []));
    renderRoutes('/register?mode=person', <RegisterPage />);
    await user.click(await screen.findByRole('tab', { name: /Nueva persona/ }));
    await screen.findByRole('textbox', { name: /Nombres/ });
    await user.click(screen.getByRole('button', { name: 'Registrar persona' }));
    expect(await screen.findByText('Ingresa los nombres.')).toBeInTheDocument();
    expect(fetch.mock.calls.some(([url, options]) => url === '/api/people' && options?.method === 'POST')).toBe(false);
  });

  it('edits only mutable person properties and preserves document identity', async () => {
    const user = userEvent.setup();
    const updated = { ...person, firstName: 'Lucía' };
    fetch.mockImplementation(async (url, options = {}) => {
      if (catalogs[url]) return jsonResponse(catalogs[url]);
      if (url === '/api/people/24' && options.method === 'PUT') return jsonResponse(updated);
      if (url === '/api/people/24') return jsonResponse(person);
      if (url === '/api/catalogs/departments/11/municipalities') return jsonResponse([{ code: '11001', name: 'Bogotá, D.C.', departmentCode: '11' }]);
      return jsonResponse([]);
    });
    renderRoutes('/records/person/24', <div />);
    expect(await screen.findByRole('heading', { name: 'Ana Pérez' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Editar' }));
    await user.clear(screen.getByRole('textbox', { name: /Nombres/ }));
    await user.type(screen.getByRole('textbox', { name: /Nombres/ }), 'Lucía');
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await waitFor(() => expect(fetch.mock.calls.some(([url, options]) => url === '/api/people/24' && options.method === 'PUT')).toBe(true));
    const updateCall = fetch.mock.calls.find(([url, options]) => url === '/api/people/24' && options.method === 'PUT');
    const body = JSON.parse(updateCall[1].body);
    expect(body).toEqual({
      firstName: 'Lucía', lastName: 'Pérez', birthDate: '1990-04-12', address: 'Calle 10 # 2-30',
      departmentCode: '11', municipalityCode: '11001', maritalStatus: 'SINGLE', postalCode: '',
    });
    expect(body).not.toHaveProperty('documentType');
    expect(body).not.toHaveProperty('documentNumber');
  });

  it('edits only application financial fields and confirms individual deletion', async () => {
    const user = userEvent.setup();
    const application = { id: 81, person, monthlyIncome: 1000000, monthlyExpenses: 1200000, dependents: 1, requestedAmount: 5000000, status: 'ACTIVE', createdAt: '2026-12-26T12:00:00Z' };
    fetch.mockImplementation(async (url, options = {}) => {
      if (catalogs[url]) return jsonResponse(catalogs[url]);
      if (url === '/api/applications/81' && options.method === 'PUT') return jsonResponse({ ...application, requestedAmount: 7000000 });
      if (url === '/api/applications/81' && options.method === 'DELETE') return { ok: true, status: 204, headers: { get: () => null } };
      if (url === '/api/applications/81') return jsonResponse(application);
      return jsonResponse([]);
    });
    renderRoutes('/records/application/81', <div />);
    expect(await screen.findByRole('heading', { name: 'Solicitud #81' })).toBeInTheDocument();
    expect(screen.getAllByText('Activa').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: 'Editar' }));
    const amountInput = screen.getByRole('spinbutton', { name: /Monto solicitado/ });
    await user.clear(amountInput);
    await user.type(amountInput, '7000000');
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await waitFor(() => expect(fetch.mock.calls.some(([url, options]) => url === '/api/applications/81' && options.method === 'PUT')).toBe(true));
    const updateCall = fetch.mock.calls.find(([url, options]) => url === '/api/applications/81' && options.method === 'PUT');
    expect(JSON.parse(updateCall[1].body)).toEqual({ monthlyIncome: 1000000, monthlyExpenses: 1200000, dependents: 1, requestedAmount: 7000000 });

    await user.click(screen.getByRole('button', { name: 'Eliminar' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('La persona asociada permanecerá registrada.');
    await user.click(screen.getByRole('button', { name: 'Confirmar eliminación' }));
    expect(await screen.findByText('Lista de registros cargada')).toBeInTheDocument();
    expect(fetch.mock.calls.some(([url, options]) => url === '/api/applications/81' && options.method === 'DELETE')).toBe(true);
  });
});
