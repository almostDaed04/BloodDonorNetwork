const supabase = require('../config/supabase');

exports.createDonor = async (data) => {
  const { data: donor, error } = await supabase
    .from('donors')
    .insert([data])
    .select();

  if (error) throw error;
  return donor[0];
};

exports.getAllDonors = async (filters) => {
  let query = supabase.from('donors').select('*');
  
  if (filters.search) {
    query = query.or(`full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`);
  }
  if (filters.blood_type) {
    query = query.eq('blood_type', filters.blood_type);
  }
  if (filters.city) {
    query = query.ilike('city', `%${filters.city}%`);
  }
  if (filters.is_active === 'true' || filters.is_active === true) {
    query = query.eq('is_active', true);
  } else if (filters.is_active === 'false' || filters.is_active === false) {
    query = query.eq('is_active', false);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
};

exports.updateDonor = async (id, data) => {
  const { data: donor, error } = await supabase
    .from('donors')
    .update(data)
    .eq('donor_id', id)
    .select();

  if (error) throw error;
  if (!donor || donor.length === 0) throw new Error("Donor not found");
  return donor[0];
};

exports.deleteDonor = async (id) => {
  const { error } = await supabase
    .from('donors')
    .delete()
    .eq('donor_id', id);

  if (error) throw error;
  return { success: true };
};