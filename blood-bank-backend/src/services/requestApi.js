const supabase = require('../config/supabase');

exports.createRequest = async (data) => {
  const { data: request, error } = await supabase
    .from('blood_requests')
    .insert([data])
    .select();

  if (error) throw error;

  return request[0];
};