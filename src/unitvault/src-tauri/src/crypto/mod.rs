use crate::crypto::encryption::EncryptedData;
use crate::error_handler::Error;
use crate::error_handler::store_errors::StoreError;
use crate::models::UnitModel;

pub mod encryption;
pub mod obfuscation;

pub fn save(model: &UnitModel, password: &String) -> Result<Vec<u8>, Error> {
    let mut encrypted = match EncryptedData::new(1){
        Ok(encrypted) => encrypted,
        Err(e) => return Err(e)
    };

    let serialize = match serde_json::to_vec(model){
        Ok(serialize) => serialize,
        Err(err) => return Err(Error::from(StoreError::EncyptCrashed))
    };

    encrypted.encrypted_data = serialize;

    match encrypted.encrypt(password.as_bytes()){
        Ok(vec) => Ok(vec),
        Err(err) => Err(err)
    }
}

pub fn load(data: Vec<u8>, password: String) -> Result<UnitModel, Error> {
    let mut decrypted = EncryptedData::default();

    match decrypted.decrypt(data, password.as_bytes()) {
        Ok(decrypted) => {},
        Err(err) => return Err(err)
    };

    let model: UnitModel = match serde_json::from_slice(&decrypted.encrypted_data.as_slice()) {
        Ok(model) => model,
        Err(e) => return Err(Error::from(StoreError::EncyptCrashed))
    };

    Ok(model)
}
