const supabase = require('../config/supabase');

exports.createRequest = async (data) => {
  const { data: request, error } = await supabase
    .from('blood_requests')
    .insert([data])
    .select();

  if (error) throw error;

  return request[0];
};


exports.fulfillRequest = async (requestId) => {
  // 1. Get request
  const { data: request, error: reqError } = await supabase
    .from('blood_requests')
    .select('*')
    .eq('request_id', requestId)
    .single();

  if (reqError) throw reqError;

  // 2. Get available units
  const { data: units, error: unitError } = await supabase
    .from('blood_inventory')
    .select('*')
    .eq('blood_type', request.blood_type)
    .eq('component', request.component)
    .eq('status', 'Available')
    .limit(request.units_needed);

  if (unitError) throw unitError;

  if (!units || units.length === 0) {
    throw new Error("No blood units available");
  }

  // 3. Update inventory status
  const unitIds = units.map(u => u.unit_id);

  await supabase
    .from('blood_inventory')
    .update({ status: 'Used' })
    .in('unit_id', unitIds);

  // 4. Insert dispatch records
  const dispatchData = unitIds.map(id => ({
    request_id: requestId,
    unit_id: id
  }));

  await supabase
    .from('dispatch_records')
    .insert(dispatchData);

  // 5. Update request status
  await supabase
    .from('blood_requests')
    .update({
      status: units.length === request.units_needed
        ? 'Fulfilled'
        : 'Partially Fulfilled',
      fulfilled_at: new Date()
    })
    .eq('request_id', requestId);

  return {
    message: "Request processed",
    units_dispatched: units.length
  };
};

exports.getAllRequests = async (filters) => {
  let query = supabase.from('blood_requests').select('*');

  if (filters.urgency) {
    query = query.eq('urgency', filters.urgency);
  }
  if (filters.status) {
    query = query.eq('status', filters.status);
  }
  if (filters.blood_type) {
    query = query.eq('blood_type', filters.blood_type);
  }

  // order by requested_at desc
  query = query.order('requested_at', { ascending: false });

  const { data, error } = await query;
  if (error) throw error;
  return data;
};

exports.cancelRequest = async (requestId) => {
  const { data, error } = await supabase
    .from('blood_requests')
    .update({ status: 'Cancelled' })
    .eq('request_id', requestId)
    .select();

  if (error) throw error;
  if (!data || data.length === 0) throw new Error("Request not found");
  return data[0];
};