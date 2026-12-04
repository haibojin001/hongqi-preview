$(document).ready(function() {
    
    // Handle contact method change
    $('#contact_method').on('change', function() {
        var selectedMethod = $(this).val();
        var contactFieldRow = $('#contact-field-row');
        var phoneFieldGroup = $('#phone-field-group');
        var emailFieldGroup = $('#email-field-group');
        var phoneInput = $('#phone');
        var emailInput = $('#email');
        
        // Hide both fields first
        phoneFieldGroup.hide();
        emailFieldGroup.hide();
        phoneInput.prop('required', false).val('');
        emailInput.prop('required', false).val('');
        
        // Show the appropriate field based on selection
        if (selectedMethod === 'Email') {
            contactFieldRow.show();
            emailFieldGroup.show();
            emailInput.prop('required', true);
        } else if (selectedMethod === 'Phone' || selectedMethod === 'Text') {
            contactFieldRow.show();
            phoneFieldGroup.show();
            phoneInput.prop('required', true);
        } else {
            contactFieldRow.hide();
        }
    });
    
    $('form.appointmentForm').submit(function(e) {
        e.preventDefault();
        
        var form = $(this);
        var submitBtn = form.find('button[type="submit"]');
        var messageDiv = $('#appointmentMessage');
        
        // Clear previous messages
        messageDiv.removeClass('success error').html('');
        form.find('.validation').html('');
        
        // Disable submit button
        submitBtn.prop('disabled', true);
        var originalText = submitBtn.text();
        submitBtn.text('Sending...');
        
        // Get form data
        var formData = new FormData(form[0]);
        
        // Send AJAX request to FormSpree
        $.ajax({
            type: 'POST',
            url: form.attr('action'),
            data: formData,
            dataType: 'json',
            processData: false,
            contentType: false,
            success: function(response) {
                messageDiv.addClass('success').html('Thank you! Your appointment request has been sent. We will contact you shortly to confirm.');
                form[0].reset();
                
                // Hide contact field row after reset
                $('#contact-field-row').hide();
                $('#phone-field-group').hide();
                $('#email-field-group').hide();
                
                // Re-enable button
                submitBtn.prop('disabled', false);
                submitBtn.text(originalText);
                
                // Scroll to message
                $('html, body').animate({
                    scrollTop: messageDiv.offset().top - 100
                }, 500);
            },
            error: function(xhr) {
                var errorMessage = 'Sorry, there was an error sending your appointment request. Please try again or call us at (217) 607-0031.';
                
                // Check if it's a validation error
                if (xhr.status === 422) {
                    errorMessage = 'Please check all fields and try again.';
                }
                
                messageDiv.addClass('error').html(errorMessage);
                
                // Re-enable button
                submitBtn.prop('disabled', false);
                submitBtn.text(originalText);
                
                // Scroll to message
                $('html, body').animate({
                    scrollTop: messageDiv.offset().top - 100
                }, 500);
            }
        });
        
        return false;
    });
    
    // Set minimum date to today
    var today = new Date().toISOString().split('T')[0];
    $('input[type="date"]').attr('min', today);
    
});

